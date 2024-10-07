import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export default class OrganizationSocial extends Model {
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

export function getSocialType(platform: string): number {
  switch (platform) {
    case 'twitter':
      return 1;
    case 'instagram':
      return 2;
    case 'facebook':
      return 3;
  }

  return 0;
};

export function getSocialPlatform(socialTypeId: number): string {
  switch (socialTypeId) {
    case 1:
      return 'twitter';
    case 2:
      return 'instagram';
    case 3:
      return 'facebook';
  }

  return '';
}