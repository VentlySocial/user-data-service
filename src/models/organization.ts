import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { User } from './user';

export class Organization extends Model {
    public id!: number;
    public name!: string;
    public uuid!: string;
    public bio?: string;
    public profilePhotoId?: string;
    public profilePhotoBlurhash?: string;
    public cityId!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    // Add these methods for TypeScript type checking
    public addFollower!: (user: User) => Promise<void>;
    public removeFollower!: (user: User) => Promise<void>;
    public getFollowers!: () => Promise<User[]>;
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
    },
    {
        tableName: 'organizations',
        sequelize,
    }
);

export default Organization;