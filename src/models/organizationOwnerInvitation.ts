import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { Organization } from './organization';
import { User } from './user';

class OrganizationOwnerInvitation extends Model {
  public id!: number;
  public organizationId!: number;
  public invitedUserId!: number;
  public invitedByUserId!: number;
  public status!: 'pending' | 'accepted' | 'rejected';
  public expiresAt!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

OrganizationOwnerInvitation.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    organizationId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: Organization,
        key: 'id',
      },
    },
    invitedUserId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    invitedByUserId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    tableName: 'organization_owner_invitations',
    sequelize,
  }
);

// Set up associations
Organization.hasMany(OrganizationOwnerInvitation, {
  foreignKey: 'organizationId',
  as: 'ownerInvitations',
});

OrganizationOwnerInvitation.belongsTo(Organization, {
  foreignKey: 'organizationId',
});

User.hasMany(OrganizationOwnerInvitation, {
  foreignKey: 'invitedUserId',
  as: 'receivedOwnerInvitations',
});

User.hasMany(OrganizationOwnerInvitation, {
  foreignKey: 'invitedByUserId',
  as: 'sentOwnerInvitations',
});

OrganizationOwnerInvitation.belongsTo(User, {
  foreignKey: 'invitedUserId',
  as: 'invitedUser',
});

OrganizationOwnerInvitation.belongsTo(User, {
  foreignKey: 'invitedByUserId',
  as: 'invitedByUser',
});

export default OrganizationOwnerInvitation;