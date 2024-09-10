import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { User } from './user';
import { Business } from './business';

export class UserBusiness extends Model {
    public userId!: number;
    public businessId!: number;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserBusiness.init(
    {
        userId: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            references: {
                model: User,
                key: 'id',
            },
        },
        businessId: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            references: {
                model: Business,
                key: 'id',
            },
        },
    },
    {
        tableName: 'user_businesses',
        sequelize, // passing the `sequelize` instance is required
    }
);