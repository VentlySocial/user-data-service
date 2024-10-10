import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { Organization } from './organization';
import { User } from './user';

export enum OrganizationOwnerInvitationStatus {
  PENDING = 0,
  ACCEPTED = 1,
  REJECTED = 2,
}

class OrganizationOwnerInvitation extends Model {
  public id!: number;
  public organizationId!: number;
  public invitedUserId!: number;
  public invitedByUserId!: number;
  public status!: OrganizationOwnerInvitationStatus;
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
      allowNull: false
    },
    invitedUserId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    invitedByUserId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    status: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    }
  },
  {
    tableName: 'organization_owner_invitations',
    sequelize,
    timestamps: true,
  }
);


export default OrganizationOwnerInvitation;