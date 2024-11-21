import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import organizationService from '../services/organizationService';
import { Point } from './point';

export class Organization extends Model {
    public id!: number;
    public name!: string;
    public uuid!: string;
    public bio?: string;
    public profilePhotoId?: string;
    public profilePhotoBlurhash?: string;
    public cityId!: string;
    public address?: string;
    public location?: Point;
}

Organization.init(
    {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: new DataTypes.STRING(128),
            allowNull: false,
        },
        uuid: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
        },
        bio: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        profilePhotoId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        profilePhotoBlurhash: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        cityId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        location: {
            type: new DataTypes.GEOMETRY('POINT', 4326),
            allowNull: false,
        },
    },
    {
        tableName: 'organizations',
        sequelize,
        timestamps: true,
        indexes: [
            {
                fields: ['location'],
                type: 'SPATIAL'
            }
        ],
    }
);

export function transformToSimpleOrganization(organization: Organization) {
    return {
        uuid: organization.uuid,
        name: organization.name,
        profilePhotoId: organization.profilePhotoId,
        profilePhotoBlurhash: organization.profilePhotoBlurhash,
        cityId: organization.cityId
    }
}

export async function translateOrganization(organization: Organization, userId?: number): Promise<any> {
    

    if (userId) {
        const isOwner = await organizationService.isUserOwnerOfOrganization(userId, organization.id);
        const isFollowing = await organizationService.isUserFollowingOrganization(userId, organization.id);
        return {
            uuid: organization.uuid,
            name: organization.name,
            bio: organization.bio,
            profilePhotoId: organization.profilePhotoId,
            profilePhotoBlurhash: organization.profilePhotoBlurhash,
            cityId: organization.cityId,
            followerCount: await organizationService.getOrganizationFollowerCount(organization.id),
            isOwner: isOwner,
            isFollowing: isFollowing,
            socials: await organizationService.getOrganizationSocials(organization.id),
            address: organization.address,
            location: organization.location
        };
    }

    return {
        uuid: organization.uuid,
        name: organization.name,
        bio: organization.bio,
        profilePhotoId: organization.profilePhotoId,
        profilePhotoBlurhash: organization.profilePhotoBlurhash,
        cityId: organization.cityId,
        followerCount: await organizationService.getOrganizationFollowerCount(organization.id),
        isOwner: false,
        isFollowing: false,
        socials: await organizationService.getOrganizationSocials(organization.id),
        address: organization.address,
        location: organization.location
    };
}
export default Organization;