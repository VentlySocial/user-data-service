import UserRoles, { UserRole } from '../models/userRoles';

class UserRolesService {
    private roleCache: Map<number, UserRole[]>;

    constructor() {
        this.roleCache = new Map();
    }

    public async getUserRoles(userId: number): Promise<UserRole[]> {
        if (this.roleCache.has(userId)) {
            return this.roleCache.get(userId)!;
        }

        const roles = await UserRoles.findAll({
            where: { userId },
            attributes: ['role']
        });

        const userRoles = roles.map(r => r.role);
        this.roleCache.set(userId, userRoles);
        return userRoles;
    }

    public async addUserRole(userId: number, role: UserRole): Promise<void> {
        await UserRoles.create({
            userId,
            role
        });
        this.roleCache.delete(userId);
    }

    public async removeUserRole(userId: number, role: UserRole): Promise<void> {
        await UserRoles.destroy({
            where: {
                userId,
                role
            }
        });
        this.roleCache.delete(userId);
    }

    public async hasRole(userId: number, role: UserRole): Promise<boolean> {
        const roles = await this.getUserRoles(userId);
        return roles.includes(role);
    }

    public async isAdmin(userId: number): Promise<boolean> {
        return this.hasRole(userId, UserRole.ADMIN);
    }
}

export default new UserRolesService();
