import { DataTypes, Model } from 'sequelize';
import sequelize from '../db';

class User extends Model {
  public id!: number;
  public uuid!: string;
  public cognitoUserId!: string;
  public username!: string;
  public name!: string;
  public bio!: string;
  public profilePhotoId!: string;
  public profilePhotoBlurhash!: string;
  public phoneNumber!: string;
  public email!: string;
  public transformForResponse(includeFollowers: boolean): object {
    return {
      uuid: this.uuid,
      username: this.username,
      name: this.name,
      bio: this.bio,
      profilePhotoId: this.profilePhotoId,
      profilePhotoBlurhash: this.profilePhotoBlurhash
    };
  }
}

User.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  uuid: {
    type: DataTypes.STRING,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false
  },
  cognitoUserId: DataTypes.STRING,
  username: DataTypes.STRING,
  name: DataTypes.STRING,
  bio: DataTypes.STRING,
  profilePhotoId: DataTypes.STRING,
  profilePhotoBlurhash: DataTypes.STRING,
  phoneNumber: DataTypes.STRING,
  email: DataTypes.STRING,
  isActive: DataTypes.BOOLEAN
}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',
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
        profilePhotoId: this.profilePhotoId,
        profilePhotoBlurhash: this.profilePhotoBlurhash
    };
};

export default User
