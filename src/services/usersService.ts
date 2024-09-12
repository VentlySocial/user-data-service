import User from "../models/user";
import { cache } from "../utils/cache";

class UsersService {
    public async getUserFromCache(userId: number) {
        const cacheKey = this.getCacheKeyForUserId(userId);
        if (cache.has(cacheKey)) {
            return cache.get(cacheKey);
        } else {
            const user = await User.findByPk(userId);
            if (user) {
                cache.set(cacheKey, user.toJSON());
                return user;
            }
        }
    }

    public removeUserFromCache(userId: number): void {
        const cacheKey = this.getCacheKeyForUserId(userId);
        cache.delete(cacheKey);
    }

    public async getIdFromUuid(uuid: string) {
        const cacheKey = this.getCacheKeyForUuid(uuid);
        if (cache.has(cacheKey)) {
            return parseInt(cache.get(cacheKey)?.[0] ?? '0');
        } else {
            const id = await User.findOne({
                attributes: ['id'],
                where: { uuid: uuid },
            }).then(user => user?.id);
            if (id) {
                cache.set(cacheKey, [id.toString()]);
                return id;
            }
        }
    }

    private getCacheKeyForUuid(uuid: string): string {
        return `uuid:${uuid}`;
    }

    private getCacheKeyForUserId(userId: number): string {
        return `user:${userId}`;
    }

    public async updateUser(uuid: string, updateData: Partial<User>) {
        const user = await User.findOne({ where: { uuid } });
        if (!user) {
            throw new Error('User not found');
        }
        await user.update(updateData);
        this.removeUserFromCache(user.id);
        return user;
    }

    public async deactivateUser(uuid: string) {
        const user = await User.findOne({ where: { uuid } });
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
}

export default new UsersService();