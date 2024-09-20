import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export default class UserSocial extends Model {
  public userId!: number;
  public socialTypeId!: number;
  public username!: string;
}

UserSocial.init({
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'users',
      key: 'id'
    }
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
  modelName: 'UserSocial',
  tableName: 'user_socials',
  indexes: [
    {
      unique: true,
      fields: ['socialTypeId', 'username']
    }
  ]
});