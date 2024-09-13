import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';

export class Following extends Model {
  public userId!: number;
  public followingId!: number;
}

Following.init({
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true
  },
  followingId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true
  }
},
{
  sequelize,
  modelName: 'Following',
  tableName: 'followings',
  indexes: [
    {
      fields: ['followingId', "userId"]
    },
  ]
}

);

export default Following;
