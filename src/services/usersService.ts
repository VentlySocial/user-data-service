import { LRUCache } from "lru-cache";
import User from "../models/user";

class UsersService {

    private userCache = new LRUCache<number, User>({
        max: 100000
    });

    private uuidCache = new LRUCache<string, number>({
        max: 1000000
    });

    public async getUserFromCache(userId: number) {
        if (this.userCache.has(userId)) {
            return this.userCache.get(userId);
        } else {
            const user = await User.findByPk(userId);
            if (user) {
                this.userCache.set(userId, user);
                return user;
            }
        }
    }
    
    public removeUserFromCache(userId: number): void {
        this.userCache.delete(userId);
    }

    public async getIdFromUuid(uuid: string) {
        if (this.uuidCache.has(uuid)) {
            return this.uuidCache.get(uuid);
        } else {
            const id = await User.findOne({
                attributes: ['id'],
                where: { uuid: uuid },
            }).then(user => user?.id);
            if (id) {
                this.uuidCache.set(uuid, id);
                return id;
            }
        }
    }

    public async updateUser(userId: number, updateData: Partial<User>) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('User not found');
        }
        await user.update(updateData);
        this.removeUserFromCache(user.id);
        return user;
    }

    public async deactivateUser(userId: number) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('User not found');
        }
        await user.update({ isActive: false });
        this.removeUserFromCache(user.id);
        return user;
    }

    public async getUser(uuid: string) {
        const userId = await this.getIdFromUuid(uuid);
        if (!userId) {
            throw new Error('User not found');
        }
        const user = await this.getUserFromCache(userId);
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }

    public async getUsers() {
        const users = await User.findAll();
        return users;
    }
}

export default new UsersService();