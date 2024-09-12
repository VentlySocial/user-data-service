import Following from "../models/following";
import { cache } from "../utils/cache";
import usersService from "./usersService";

class FollowersService {

    public async getFollowersFromCache(userId: number) {
        const cacheKey = this.getCacheKeyForFollowersUserId(userId);
        if (cache.has(cacheKey)) {
            return cache.get(cacheKey);
        } else {
            const users = await Following.findAll({
                attributes: ['userId'],
                where: { followingId: userId },
            }).then(followers => followers.map(follower => {
                return usersService.getUserFromCache(follower.userId);
            }));
            if (users && users.length > 0) {
                cache.set(cacheKey, [JSON.stringify(users)]);
            }
            return users;
        }
    }

    public async getFollowingFromCache(userId: number) {
        const cacheKey = this.getCacheKeyForFollowingUserId(userId);
        if (cache.has(cacheKey)) {
            return cache.get(cacheKey);
        } else {
            const users = await Following.findAll({
                attributes: ['followingId'],
                where: { userId: userId },
            }).then(following => following.map(followingUser => {
                return usersService.getUserFromCache(followingUser.followingId);
            }));
            cache.set(cacheKey, [JSON.stringify(users)]);
            return users;
        }
    }

    public removeFollowingFromCache(userId: number) {
        const cacheKey = this.getCacheKeyForFollowingUserId(userId);
        cache.delete(cacheKey);
    }

    public removeFollowerFromCache(userId: number) {
        const cacheKey = this.getCacheKeyForFollowersUserId(userId);
        cache.delete(cacheKey);
    }

    public async followUser(followerId: number, followingId: number) {
        await Following.create({ userId: followerId, followingId });
        this.removeFollowingFromCache(followerId);
        this.removeFollowerFromCache(followingId);
    }

    public async unfollowUser(followerId: number, followingId: number) {
        await Following.destroy({ where: { userId: followerId, followingId } });
        this.removeFollowingFromCache(followerId);
        this.removeFollowerFromCache(followingId);
    }

    private getCacheKeyForFollowersUserId(userId: number) {
        return `followers:${userId}`;
    }

    private getCacheKeyForFollowingUserId(userId: number) {
        return `following:${userId}`;
    }
}

export default new FollowersService();
