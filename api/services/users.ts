import User from "../models/user";
import { cache } from "../utils/cache";

export const getUserFromCache = async (userId: number) => {
    const cacheKey = getCacheKeyForUserId(userId);
    if(cache.has(cacheKey)) {
        const user = cache.get(cacheKey);
        return user
    } else {
        const user = await User.findByPk(userId);
        if(user) {
            cache.set(cacheKey, user.toJSON());
            return user;
        }
    }
}

export const removeUserFromCache = (userId: number): void => {
    const cacheKey = getCacheKeyForUserId(userId);
    cache.delete(cacheKey);
}

export const getIdFromUuid = async (uuid: string) => {
    const cacheKey = getCacheKeyForUuid(uuid);
    if(cache.has(cacheKey) ) {
        // convert the string to a number
        const userId = parseInt(cache.get(cacheKey)?.[0] ?? '0');
        return userId
    } else {
        const id = await User.findOne({
            attributes: ['id'],
            where: { uuid },
        }).then(user => user?.id);
        if(id) {
            cache.set(cacheKey, [id.toString()]);
            return id;
        }
    }
}

const getCacheKeyForUuid = (uuid: string): string => {
    return `uuid:${uuid}`;
}

const getCacheKeyForUserId = (userId: number): string=> {
    return `user:${userId}`;
}
