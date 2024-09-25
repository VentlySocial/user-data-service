import { Organization } from '../models/organization';
import { User } from '../models/user';
import OrganizationFollower from '../models/organizationFollower';
import OrganizationOwnerInvitation from '../models/organizationOwnerInvitation';
import { Op } from 'sequelize';

class OrganizationService {
  async createOrganization(name: string, bio?: string): Promise<Organization> {
    return Organization.create({ name, bio });
  }

  async getOrganizationById(id: number): Promise<Organization | null> {
    return Organization.findByPk(id);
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
  }

  async unfollowOrganization(organizationId: number, userId: number): Promise<void> {
    const organizationFollower = await OrganizationFollower.findOne({
      where: { organizationId, userId }
    });

    if (!organizationFollower) {
      throw new Error('User is not following this organization');
    }

    await organizationFollower.destroy();
  }

  async getOrganizationFollowers(organizationId: number): Promise<User[]> {
    const organization = await Organization.findByPk(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    return organization.getFollowers();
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
}

export default new OrganizationService();