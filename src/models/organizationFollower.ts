import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { Organization } from './organization';
import { User } from './user';

class OrganizationFollower extends Model {
  public organizationId!: number;
  public userId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

OrganizationFollower.init(
  {
    organizationId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      references: {
        model: Organization,
        key: 'id',
      },
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      references: {
        model: User,
        key: 'id',
      },
    },
  },
  {
    tableName: 'organization_followers',
    sequelize,
  }
);

// Set up associations
Organization.belongsToMany(User, {
  through: OrganizationFollower,
  as: 'followers',
  foreignKey: 'organizationId',
});

User.belongsToMany(Organization, {
  through: OrganizationFollower,
  as: 'followedOrganizations',
  foreignKey: 'userId',
});

export default OrganizationFollower;