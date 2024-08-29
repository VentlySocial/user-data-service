import Following from "../models/following";
import User from "../models/user";
import { cache } from "../utils/cache";
import { getUserFromCache } from "./users";

export const getFollowersFromCache = (userId: string) => {
    // Write the code to get the followers from the cache
    const cacheKey = getCacheKeyForFollowersUserId(userId);
    if(cache.has(cacheKey)) {
        const followers = cache.get(cacheKey);
        return followers;
    } else {
        const users = Following.findAll({
            attributes: ['userId'],
            where: { followingId: userId },
        }).then(followers => followers.map(follower => {
            const user = getUserFromCache(follower.userId)
            return user;
        }));
        cache.set(cacheKey, users);
        return users;
    }
}

export const getFollowingFromCache = (userId: string) => {
    // Write the code to get the followers from the cache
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
        cache.set(cacheKey, users);
        return users;
    }
}

export const removeFollowingFromCache = (userId: string) => {
    const cacheKey = getCacheKeyForFollowingUserId(userId);
    cache.delete(cacheKey);
}

export const removeFollowerFromCache = (userId: string) => {
    const cacheKey = getCacheKeyForFollowersUserId(userId);
    cache.delete(cacheKey);
}

const getCacheKeyForFollowersUserId = (userId: string) => {
    return `followers:${userId}`;
}


const getCacheKeyForFollowingUserId = (userId: string) => {
    return `following:${userId}`;
}