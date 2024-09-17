import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';

export class User extends Model {
  public id!: number;
  public uuid!: string;
  public phoneNumber!: string;
  public firstName?: string;
  public lastName?: string;
  public bio?: string;
  public profilePhotoId?: string;
  public profilePhotoBlurhash?: string;
  public isConfirmed!: boolean;
  public isActive!: boolean;
  
  public transformForResponse(includeFollowers: boolean): object {
    return {
      uuid: this.uuid,
      username: this.firstName + " " + this.lastName,
      firstName: this.firstName,
      lastName: this.lastName,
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
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  isConfirmed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  firstName: DataTypes.STRING,
  lastName: DataTypes.STRING,
  bio: DataTypes.STRING,
  profilePhotoId: DataTypes.STRING,
  profilePhotoBlurhash: DataTypes.STRING,
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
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

export default User
