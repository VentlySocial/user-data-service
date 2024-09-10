import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';

export class User extends Model {
  public id!: number;
  public uuid!: string;
  public cognitoUserId!: string;
  public phoneNumber!: string;
  public username!: string;
  public firstName!: string;
  public lastName!: string;
  public bio?: string;
  public profilePhotoId?: string;
  public profilePhotoBlurhash?: string;
  public is_confirmed!: boolean;
  
  public transformForResponse(includeFollowers: boolean): object {
    return {
      uuid: this.uuid,
      username: this.username,
      firstName: this.firstName,
      lastName: this.lastName,
      bio: this.bio,
      profilePhotoId: this.profilePhotoId,
      profilePhotoBlurhash: this.profilePhotoBlurhash,
      is_confirmed: this.is_confirmed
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
  cognitoUserId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  is_confirmed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  firstName: DataTypes.STRING,
  lastName: DataTypes.STRING,
  bio: DataTypes.STRING,
  profilePhotoId: DataTypes.STRING,
  profilePhotoBlurhash: DataTypes.STRING,
  isActive: DataTypes.BOOLEAN,
  username: DataTypes.STRING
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
        firstName: this.firstName,
        lastName: this.lastName,
        bio: this.bio,
        profilePhotoId: this.profilePhotoId,
        profilePhotoBlurhash: this.profilePhotoBlurhash
    };
};

export default User
