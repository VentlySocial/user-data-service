import { DataTypes, Model } from 'sequelize';
import sequelize from '../db';
import User from './user';

const Following = sequelize.define('User', {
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
  indexes: [
    {
      fields: ['followingId']
    },
  ]
}

);

export default Following;
