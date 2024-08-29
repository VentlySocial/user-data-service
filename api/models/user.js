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
  profilePhotoId: DataTypes.STRING,
  phoneNumber: DataTypes.STRING,
  email: DataTypes.STRING,
  isActive: DataTypes.BOOLEAN
});

User.prototype.transformForResponse = function(includeFollowers) {
    return {
        id: this.id,
        username: this.username,
        name: this.name,
        bio: this.bio,
        profilePhotoId: this.profilePhotoId
    };
};

module.exports = { User };
