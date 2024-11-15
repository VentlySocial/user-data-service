import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export enum UserRole {
    ADMIN = 1
}

class UserRoles extends Model {
    public id!: number;
    public userId!: number;
    public role!: UserRole;
}

UserRoles.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    role: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    sequelize,
    tableName: 'user_roles'
});

export default UserRoles;
