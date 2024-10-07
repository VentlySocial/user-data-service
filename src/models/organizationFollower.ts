import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

class OrganizationFollower extends Model {
  public organizationId!: number;
  public userId!: number;
}

OrganizationFollower.init(
  {
    organizationId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true
    },
  },
  {
    tableName: 'organization_followers',
    sequelize,
    timestamps: true,
  }
);

export default OrganizationFollower;