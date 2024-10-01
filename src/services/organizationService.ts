import { Organization } from '../models/organization';
import { User } from '../models/user';
import OrganizationFollower from '../models/organizationFollower';
import OrganizationOwnerInvitation from '../models/organizationOwnerInvitation';
import { Op, where } from 'sequelize';
import { LRUCache } from 'lru-cache';
import OrganizationOwner from '../models/organizationOwner';
import OrganizationSocial, { getSocialType } from '../models/organizationSocial';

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
      const id = await Organization.findOne({
        attributes: ['id'],
        where: { uuid: uuid },
      }).then(organization => organization?.id);

      if (id) {
        this.uuidCache.set(uuid, id);
      }

      return id;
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
    const organizationOwner = await OrganizationOwner.findOne({
      where: {
        userId,
        organizationId,
      },
    });
    return !!organizationOwner;
  }

  async createOrganization(org: any): Promise<Organization> {
    return Organization.create(org);
  }

  async getOrganizationById(id: number): Promise<Organization | null> {
    return Organization.findByPk(id);
  }

  public async getOrganizationsByUuids(uuids: number[]): Promise<Organization[]> {
    return Organization.findAll({
      where: { uuid: uuids }
    });
  }

  async updateOrganization(id: number, data: Partial<Organization>): Promise<[number, Organization[]]> {
    return Organization.update(data, { where: { id }, returning: true });
  }

  async deleteOrganization(id: number): Promise<number> {
    return Organization.destroy({ where: { id } });
  }

  async getAllOrganizationsForCity(cityId: string): Promise<Organization[]> {
    return Organization.findAll({ where: { cityId } });
  }

  async followOrganization(organizationId: number, userId: number): Promise<void> {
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
    const organization = await Organization.findByPk(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const invitedUser = await User.findByPk(invitedUserId);
    if (!invitedUser) {
      throw new Error('Invited user not found');
    }

    const invitedByUser = await User.findByPk(invitedByUserId);
    if (!invitedByUser) {
      throw new Error('Inviting user not found');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Invitation expires in 7 days

    return OrganizationOwnerInvitation.create({
      organizationId,
      invitedUserId,
      invitedByUserId,
      expiresAt,
    });
  }

  async acceptOwnerInvitation(invitationId: number, userId: number): Promise<void> {
    const invitation = await OrganizationOwnerInvitation.findByPk(invitationId);
    if (!invitation) {
      throw new Error('Invitation not found');
    }

    if (invitation.invitedUserId !== userId) {
      throw new Error('User is not the invited user for this invitation');
    }

    if (invitation.status !== 'pending') {
      throw new Error('Invitation is not pending');
    }

    if (invitation.expiresAt < new Date()) {
      throw new Error('Invitation has expired');
    }

    await invitation.update({ status: 'accepted' });

    // Add logic here to make the user an owner of the organization
    // This might involve updating a separate table or adding a column to the organizations table
  }

  async rejectOwnerInvitation(invitationId: number, userId: number): Promise<void> {
    const invitation = await OrganizationOwnerInvitation.findByPk(invitationId);
    if (!invitation) {
      throw new Error('Invitation not found');
    }

    if (invitation.invitedUserId !== userId) {
      throw new Error('User is not the invited user for this invitation');
    }

    if (invitation.status !== 'pending') {
      throw new Error('Invitation is not pending');
    }

    await invitation.update({ status: 'rejected' });
  }

  async getPendingOwnerInvitations(userId: number): Promise<OrganizationOwnerInvitation[]> {
    return OrganizationOwnerInvitation.findAll({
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

  async getAllOrganizations(): Promise<Organization[]> {
    return Organization.findAll();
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
}
export default new OrganizationService();