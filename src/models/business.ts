import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import { User } from './user';

export class Business extends Model {
    public id!: number;
    public name!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Business.init(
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
    },
    {
        tableName: 'businesses',
        sequelize, // passing the `sequelize` instance is required
    }
);