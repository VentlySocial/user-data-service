import { DataTypes } from 'sequelize';
import sequelize from '../db';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  uuid: {
    type: DataTypes.STRING,
    defaultValue: DataTypes.UUIDV4
  },
  cognitoUserId: DataTypes.STRING,
  username: DataTypes.STRING,
  name: DataTypes.STRING,
  bio: DataTypes.STRING,
  profilePhotoId: DataTypes.STRING,
  phoneNumber: DataTypes.STRING,
  email: DataTypes.STRING,
  isActive: DataTypes.BOOLEAN
}, {
  indexes: [
    {
      unique: true,
      fields: ['uuid'],
    },
  ]
});

User.prototype.transformForResponse = function(includeFollowers) {
    return {
        uuid: this.uuid,
        username: this.username,
        name: this.name,
        bio: this.bio,
        profilePhotoId: this.profilePhotoId
    };
};

export default User
