const { DataTypes } = require('sequelize');
const sequelize = require('./db');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  cognitoUserId: DataTypes.STRING,
  username: DataTypes.STRING,
  name: DataTypes.STRING,
  bio: DataTypes.STRING,
  isActive: DataTypes.BOOLEAN,
  firstIpAddress: DataTypes.STRING,
});

const Business = sequelize.define('Business', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  name: DataTypes.STRING,
  categoryID: DataTypes.INTEGER,
  locationLatitude: DataTypes.DOUBLE,
  locationLongitude: DataTypes.DOUBLE,
  locationLabel: DataTypes.STRING,
  isActive: DataTypes.BOOLEAN,
});

const UserBusinesses = sequelize.define('UserBusinesses', {
  userId: {
    type: DataTypes.STRING,
    references: {
      model: User,
      key: 'id',
    },
  },
  businessId: {
    type: DataTypes.STRING,
    references: {
      model: Business,
      key: 'id',
    },
  },
});

module.exports = { User, Business, UserBusinesses };
