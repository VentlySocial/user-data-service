import Following from "../models/following";
import { cache } from "../utils/cache";
import { getUserFromCache } from "./users";

export const getFollowersFromCache =async (userId: number) => {
    const cacheKey = getCacheKeyForFollowersUserId(userId);
    if(cache.has(cacheKey)) {
        const followers = cache.get(cacheKey);
        return followers;
    } else {
        const users = await Following.findAll({
            attributes: ['userId'],
            where: { followingId: userId },
        }).then(followers => followers.map(follower => {
            const user = getUserFromCache(follower.userId)
            return user;
        }));
        if(users && users.length> 0) {
            cache.set(cacheKey, [JSON.stringify(users)]);
        }
    
        return users;
    }
}

export const getFollowingFromCache = (userId: number) => {
    const cacheKey = getCacheKeyForFollowingUserId(userId);
    if(cache.has(cacheKey)) {
        const followers = cache.get(cacheKey);
        return followers;
    } else {
        const users = Following.findAll({
            attributes: ['followingId'],
            where: { userId: userId },
        }).then(following => following.map(followingUser => {
            const user = getUserFromCache(followingUser.followingId)
            return user;
        }));
        cache.set(cacheKey, [JSON.stringify(users)]);
        return users;
    }
}

export const removeFollowingFromCache = (userId: number) => {
    const cacheKey = getCacheKeyForFollowingUserId(userId);
    cache.delete(cacheKey);
}

export const removeFollowerFromCache = (userId: number) => {
    const cacheKey = getCacheKeyForFollowersUserId(userId);
    cache.delete(cacheKey);
}

const getCacheKeyForFollowersUserId = (userId: number) => {
    return `followers:${userId}`;
}


const getCacheKeyForFollowingUserId = (userId: number) => {
    return `following:${userId}`;
}