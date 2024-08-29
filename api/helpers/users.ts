import User from "../models/user";
import { cache } from "../utils/cache";

export const getUserFromCache = (userId: string) => {
    const cacheKey = getCacheKeyForUserId(userId);
    if(cache.has(cacheKey)) {
        const user = cache.get(userId);
        return user
    } else {
        const user = User.findByPk(userId);
        cache.set(cacheKey, user);
        return user;
    }
}

export const removeUserFromCache = (userId: string) => {
    const cacheKey = getCacheKeyForUserId(userId);
    cache.delete(cacheKey);
}

export const getIdFromUuid = (uuid: string) => {
    const cacheKey = getCacheKeyForUuid(uuid);
    if(cache.has(cacheKey)) {
        const userId = cache.get(cacheKey);
        return userId
    } else {
        // how to only get the id for a User object in Sequelize that matches the uuid
        const id = User.findMany({
            attributes: ['id'],
            where: { uuid },
            raw: true
        }).then(user => user?.id);
        cache.set(cacheKey, id);
        return id;
    }
}

const getCacheKeyForUuid = (uuid: string) => {
    return `uuid:${uuid}`;
}

const getCacheKeyForUserId = (userId: string) => {
    return `user:${userId}`;
}
