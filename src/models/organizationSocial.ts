import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export class OrganizationSocial extends Model {
  public organizationId!: number;
  public socialTypeId!: number;
  public username!: string;
}

OrganizationSocial.init({
  organizationId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true
  },
  socialTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'OrganizationSocial',
  tableName: 'organization_socials',
});

export default OrganizationSocial;