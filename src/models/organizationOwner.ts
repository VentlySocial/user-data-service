import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

class OrganizationOwner extends Model {
  public organizationId!: number;
  public userId!: number;

  // You can add any additional methods here if needed
}

OrganizationOwner.init(
  {
    organizationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'organization_owners',
    timestamps: true,
  }
);


export default OrganizationOwner;