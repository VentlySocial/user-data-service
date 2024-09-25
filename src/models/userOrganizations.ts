import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { User } from './user';
import { Organization } from './organization';

export class UserOrganization extends Model {
    public userId!: number;
    public organizationId!: number;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserOrganization.init(
    {
        userId: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            references: {
                model: User,
                key: 'id',
            },
        },
        organizationId: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            references: {
                model: Organization,
                key: 'id',
            },
        },
    },
    {
        tableName: 'user_organizations',
        sequelize, // passing the `sequelize` instance is required
    }
);