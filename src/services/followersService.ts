import Following from "../models/following";
import { LRUCache } from "lru-cache";
import usersService from "./usersService";
import { VentlyNotificationActionType, noticationsService } from "./notifcationsService";
import User from "../models/user";
class FollowersService {

    private followersCache = new LRUCache<number, number[]>({
        max: 100000
    });

    private followingCache = new LRUCache<number, number[]>({
        max: 100000
    });

    public async getFollowersFromCache(userId: number) {
        if (this.followersCache.has(userId)) {
            return this.followersCache.get(userId);
        } else {
            const userIds = await Following.findAll({
                attributes: ['userId'],
                where: { followingId: userId },
            }).then(f => f.map(f => {
                return f.userId;
            }));

            if (userIds.length > 0) {
                this.followersCache.set(userId, userIds);
            } else {
                this.followersCache.set(userId, []);
            }

            return userIds;
        }
    }

    public async getNumberOfFollowers(userId: number): Promise<number> {
        const followers = await this.getFollowersFromCache(userId);
        return followers ? followers.length : 0;
    }

    public async getNumberOfFollowing(userId: number): Promise<number> {
        const following = await this.getFollowingFromCache(userId);
        return following ? following.length : 0;
    }

    public async getFollowingFromCache(userId: number) {
        if (this.followingCache.has(userId)) {
            return this.followingCache.get(userId);
        } else {
            const users = await Following.findAll({
                attributes: ['followingId'],
                where: { userId: userId },
            }).then(following => following.map(followingUser => {
                return followingUser.followingId;
            }));
            if (users && users.length > 0) {
                this.followingCache.set(userId, users);
            } else {
                this.followingCache.set(userId, []);
            }
            return users;
        }
    }

    public removeFollowingFromCache(userId: number) {
        this.followingCache.delete(userId);
    }

    public removeFollowerFromCache(userId: number) {
        this.followersCache.delete(userId);
    }

    public async followUser(followerId: number, followingId: number) {
        try {
            await Following.create({ userId: followerId, followingId });
            this.removeFollowingFromCache(followerId);
            this.removeFollowerFromCache(followingId);

            const follower = await User.findByPk(followerId);
            const followingUser = await User.findByPk(followingId);
            if (follower && followingUser) {
                await noticationsService.sendNotification(followingUser.uuid, `${follower?.firstName} started following you`, VentlyNotificationActionType.NEW_FOLLOW, follower.uuid);
            }
            return true;
        }
        catch (error) {
            console.log(error);
            return false;
        }
    }

    public async unfollowUser(followerId: number, followingId: number) {
        await Following.destroy({ where: { userId: followerId, followingId } });
        this.removeFollowingFromCache(followerId);
        this.removeFollowerFromCache(followingId);
    }

    public async isFollowing(followerId: number, followingId: number): Promise<boolean> {
        const following = await this.getFollowingFromCache(followerId);
        return following ? following.includes(followingId) : false;
    }
}

export default new FollowersService();
