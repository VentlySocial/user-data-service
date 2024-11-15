import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';
import UserSocial from './userSocial';
import usersService from '../services/usersService';
import followersService from '../services/followersService';
import { getSocialPlatform } from './social';
import { UserResponse } from './userResponse';
import userRolesService from '../services/userRolesService';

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
  public isAdmin?: boolean;
}

export async function transformUserForResponse(user: User, userId?: number): Promise<UserResponse> {

  if (!userId) {
    return {
      uuid: user.uuid,
      name: user.firstName + ' ' + user.lastName,
      photo: user.profilePhotoId,
      photoBlurHash: user.profilePhotoBlurhash,
      socials: (await usersService.getUserSocials(user.id)).map((social: UserSocial) => ({
        type: getSocialPlatform(social.socialTypeId),
        username: social.username
      })),
      bio: user.bio,
      followerCount: await followersService.getNumberOfFollowers(user.id),
      followingCount: await followersService.getNumberOfFollowing(user.id),
      isAdmin: await userRolesService.isAdmin(user.id)
    }
  }

  return {
    uuid: user.uuid,
    name: user.firstName + ' ' + user.lastName,
    photo: user.profilePhotoId,
    photoBlurHash: user.profilePhotoBlurhash,
    socials: (await usersService.getUserSocials(user.id)).map((social: UserSocial) => ({
      type: getSocialPlatform(social.socialTypeId),
      username: social.username
    })),
    bio: user.bio,
    followerCount: await followersService.getNumberOfFollowers(user.id),
    followingCount: await followersService.getNumberOfFollowing(user.id),
    isFollowing: await followersService.isFollowing(userId, user.id),
    isAdmin: await userRolesService.isAdmin(user.id)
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
