import { Model, DataTypes, Sequelize } from 'sequelize';
import { Organization } from './organization';
import { User } from './user';

class OrganizationOwner extends Model {
  public organizationId!: number;
  public userId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // You can add any additional methods here if needed
}

export function initOrganizationOwner(sequelize: Sequelize): void {
  OrganizationOwner.init(
    {
      organizationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        references: {
          model: 'organizations',
          key: 'id',
        },
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        references: {
          model: 'users',
          key: 'id',
        },
      },
    },
    {
      sequelize,
      tableName: 'organization_owners',
      timestamps: true,
    }
  );

  // Define associations
  OrganizationOwner.belongsTo(Organization, { foreignKey: 'organizationId' });
  OrganizationOwner.belongsTo(User, { foreignKey: 'userId' });
  
  Organization.hasMany(OrganizationOwner, { foreignKey: 'organizationId' });
  User.hasMany(OrganizationOwner, { foreignKey: 'userId' });
}

export default OrganizationOwner;