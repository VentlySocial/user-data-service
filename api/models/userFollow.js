const { DataTypes } = require('sequelize');
const sequelize = require('./db');

const UserFollow = sequelize.define('UserFollow', {
  userId: {
    type: DataTypes.STRING,
    references: {
      model: User,
      key: 'id',
    },
  },
  followedUserId: {
    type: DataTypes.STRING,
    references: {
      model: User,
      key: 'id',
    },
  },
});

module.exports = { User };
