import organization, { Organization } from '../models/organization';
import { User } from '../models/user';
import OrganizationFollower from '../models/organizationFollower';
import OrganizationOwnerInvitation, { OrganizationOwnerInvitationStatus } from '../models/organizationOwnerInvitation';
import { Op, where } from 'sequelize';
import { LRUCache } from 'lru-cache';
import OrganizationOwner from '../models/organizationOwner';
import OrganizationSocial from '../models/organizationSocial';
import { Social, getSocialPlatform, getSocialType } from '../models/social';
import usersService from './usersService';
import userRolesService from './userRolesService';
import { VentlyNotificationActionType } from './notifcationsService';
import { noticationsService } from './notifcationsService';

class OrganizationService {

  private followersCache = new LRUCache<number, number>({
    max: 100000
  });

  private uuidCache = new LRUCache<string, number>({
    max: 1000000
  });

  public async getIdFromUuid(uuid: string) {
    if (this.uuidCache.has(uuid)) {
      return this.uuidCache.get(uuid);
    } else {
      const organization = await Organization.findOne({
        attributes: ['id'],
        where: { uuid },
      });

      if (organization) {
        const id = organization.id;
        if (id) {
          this.uuidCache.set(uuid, id);
        }
        return id;
      };

      return null;
    }
  }

  public async getOrganizationFollowerCount(organizationId: number): Promise<number> {
    if (this.followersCache.has(organizationId)) {
      return this.followersCache.get(organizationId) || 0;
    } else {
      // Start Generation Here
      const followers = await OrganizationFollower.count({
        where: { organizationId }
      });
      if (followers) {
        this.followersCache.set(organizationId, followers);

        return followers;
      } else {
        this.followersCache.set(organizationId, 0);
        return 0;
      }
    }
  }

  public async isUserOwnerOfOrganization(userId: number, organizationId: number): Promise<boolean> {
    
    const isAdmin = await userRolesService.isAdmin(userId);
    if (isAdmin) {
      return true;
    }
    
    const organizationOwner = await OrganizationOwner.findOne({
      where: {
        userId,
        organizationId,
      },
    });
    return !!organizationOwner;
  }

  async createOrganization(org: any): Promise<Organization> {
    return await Organization.create(org);
  }

  async getOrganizationById(id: number): Promise<Organization | null> {
    return await Organization.findByPk(id);
  }

  public async getOrganizationsByUuids(uuids: number[]): Promise<Organization[]> {
    return await Organization.findAll({
      where: { uuid: uuids }
    });
  }

  async updateOrganization(id: number, data: Partial<Organization>): Promise<[number, Organization[]]> {
    return await Organization.update(data, { where: { id }, returning: true });
  }

  async deleteOrganization(id: number): Promise<number> {
    return await Organization.destroy({ where: { id } });
  }

  async getAllOrganizationsForCity(cityId: string, keyword?: string, limit: number = 10, offset: number = 0): Promise<Organization[]> {
    return await Organization.findAll({ order: [['name', 'ASC']], where: { cityId, ...(keyword ? { name: { [Op.like]: `%${keyword}%` } } : {}) }, limit, offset });
  }

  async followOrganization(organizationId: number, userId: number): Promise<boolean> {
    try {
      const organization = await Organization.findByPk(organizationId);
      if (!organization) {
        throw new Error('Organization not found');
      }

      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      await OrganizationFollower.create({ organizationId, userId });

      this.followersCache.delete(organizationId);
      return true;
    }
    catch (error) {
      console.log(error);
      return false;
    }
  }

  async unfollowOrganization(organizationId: number, userId: number): Promise<void> {
    const organizationFollower = await OrganizationFollower.findOne({
      where: { organizationId, userId }
    });

    if (!organizationFollower) {
      throw new Error('User is not following this organization');
    }

    await organizationFollower.destroy();

    this.followersCache.delete(organizationId);
  }

  async getOrganizationFollowers(organizationId: number): Promise<number[]> {
    const followers = await OrganizationFollower.findAll({ attributes: ['userId'], where: { organizationId } });

    return followers.map(follower => follower.userId);
  }

  async inviteOwner(organizationId: number, invitedUserId: number, invitedByUserId: number): Promise<OrganizationOwnerInvitation> {
    const invitation = await OrganizationOwnerInvitation.create({
      organizationId,
      invitedUserId,
      invitedByUserId,
      status: OrganizationOwnerInvitationStatus.PENDING
    });

    const uuid = await usersService.getUuidFromId(invitedUserId);
    const organization = await this.getOrganizationById(organizationId)
    if (uuid && organization) {
      noticationsService.sendNotification(uuid!, `You have been invited to join ${organization.name} as an co-owner`, VentlyNotificationActionType.COOWNER_INVITATION, organization.uuid);
    }
    return invitation;
  }

  async respondToOwnerInvitation(organizationId: number, userId: number, accepted: boolean): Promise<void> {

    const invitation = await OrganizationOwnerInvitation.findOne({
      where: {
        organizationId,
        invitedUserId: userId,
        status: OrganizationOwnerInvitationStatus.PENDING
      },
    });


    if (!invitation) {
      throw new Error('Invitation not found');
    }


    await invitation.update({ status: accepted ? OrganizationOwnerInvitationStatus.ACCEPTED : OrganizationOwnerInvitationStatus.REJECTED });

    if (accepted) {
      await this.addOrganizationOwner(organizationId, userId);
    }
  }

  async getPendingOwnerInvitations(userId: number): Promise<OrganizationOwnerInvitation[]> {
    return await OrganizationOwnerInvitation.findAll({
      where: {
        invitedUserId: userId,
        status: 'pending',
        expiresAt: {
          [Op.gt]: new Date(),
        },
      },
      include: [
        {
          model: Organization,
          attributes: ['id', 'name'],
        },
        {
          model: User,
          as: 'invitedByUser',
          attributes: ['id', 'username'],
        },
      ],
    });
  }

  // Start Generation Here
  public async addOrganizationOwner(organizationId: number, userId: number): Promise<void> {
    const existingOwner = await OrganizationOwner.findOne({
      where: { organizationId, userId }
    });
    if (existingOwner) {
      throw new Error('User is already an owner of this organization');
    }

    await OrganizationOwner.create({ organizationId, userId });
  }

  public async addOrganizationSocial(organizationId: number, platform: string, username: string): Promise<void> {
    const socialTypeId = getSocialType(platform);

    await OrganizationSocial.create({ organizationId, socialTypeId, username });
  }

  public async getOrganizationSocials(organizationId: number): Promise<Social[]> {
    return (await OrganizationSocial.findAll({ where: { organizationId } })).map((social) => {
      return {
        type: getSocialPlatform(social.socialTypeId),
        username: social.username
      }
    });
  }

  public async getOrganizationsForUser(userId: number): Promise<Organization[]> {

    try {
      const ownedOrganizations = await OrganizationOwner.findAll({
        where: { userId },
        attributes: ['organizationId']
      });

      return (await Promise.all(ownedOrganizations.map(async (owner) => {
        const organization = await this.getOrganizationById(owner.organizationId);
        if (organization) {
          return organization;
        }
        return null;
      }))).filter((org): org is Organization => org !== null);
    }
    catch (error: any) {
      console.error(error);
      return [];
    }
  }

  public async isUserFollowingOrganization(userId: number, organizationId: number): Promise<boolean> {
    const followers = await this.getOrganizationFollowers(organizationId);
    return followers.includes(userId);
  }

  public async getMyFollowedOrganizationIds(userId: number, limit: number = 10000, offset: number = 0): Promise<number[]> {
    return (await OrganizationFollower.findAll({ where: { userId }, limit, offset })).map((follower) => follower.organizationId);
  }

  public async getMyOwnedOrganizationIds(userId: number): Promise<number[]> {
    return (await OrganizationOwner.findAll({ where: { userId } })).map((owner) => owner.organizationId);
  }

  public async getMyOrganizationIds(userId: number, limit: number = 10, offset: number = 0): Promise<number[]> {
    const ownedOrganizationIds = await this.getMyOwnedOrganizationIds(userId);
    const followedOrganizationIds = await this.getMyFollowedOrganizationIds(userId);
    const allOrganizationIds = [...ownedOrganizationIds, ...followedOrganizationIds];
    return [...new Set(allOrganizationIds)].slice(offset, offset + limit);
  }
}

export default new OrganizationService();