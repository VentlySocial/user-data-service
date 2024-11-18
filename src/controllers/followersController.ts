import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import followersService from '../services/followersService';
import usersService from '../services/usersService';
import blocksService from '../services/blocksService';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';

export const getMyFollowers = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const query = new QueryStringParser(req.query);
        const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
        const followers = await followersService.getFollowersFromCache(userId);

        if (followers && followers.length > 0) {
            const users = await Promise.all(followers.slice(offset, offset + limit).map(async (follower: number) => {
                const user = await usersService.getUserFromCache(follower);
                const isBlocked = await blocksService.isBlocked(userId, follower);
                if (user && user.isActive && !isBlocked) {
                    return {
                        uuid: user.uuid,
                        name: user && (user.firstName && user.firstName.trim().length > 0 || user.lastName && user.lastName.trim().length > 0) ? user.firstName + ' ' + user.lastName : 'No name',
                        profilePicture: user.profilePhotoId,
                        profilePictureBlurhash: user.profilePhotoBlurhash,
                        isFollowing: req.user ? await followersService.isFollowing(req.user.id, follower) : false
                    };
                }
            }));
            res.json(users)
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to get followers' });
    }
};

export const getMyFollowing = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const query = new QueryStringParser(req.query);
        const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

        const followings = await followersService.getFollowingFromCache(userId);

        if (followings && followings.length > 0) {
            const users = await Promise.all(followings.slice(offset, offset + limit).map(async (following: number) => {
                const user = await usersService.getUserFromCache(following);
                const isBlocked = await blocksService.isBlocked(userId, following);
                if (user && user.isActive && !isBlocked) {
                    return {
                        uuid: user.uuid,
                        name: user && (user.firstName && user.firstName.trim().length > 0 || user.lastName && user.lastName.trim().length > 0) ? user.firstName + ' ' + user.lastName : 'No name',
                        profilePicture: user.profilePhotoId,
                        profilePictureBlurhash: user.profilePhotoBlurhash,
                        isFollowing: req.user ? await followersService.isFollowing(req.user.id, following) : false
                    };
                }
            }));
            res.json(users)
        }

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to get following' });
    }
};

export const getFollowing = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const query = new QueryStringParser(req.query);
        const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

        const userId = await usersService.getIdFromUuid(req.params.uuid);
        if (userId) {
            const followings = await followersService.getFollowingFromCache(userId);
            if (followings && followings.length > 0) {
                const users = await Promise.all(followings.slice(offset, offset + limit).map(async (following: number) => {
                    const user = await usersService.getUserFromCache(following);
                    const isBlocked = await blocksService.isBlocked(userId, following);
                    if (user && user.isActive && !isBlocked) {
                        return {
                            uuid: user.uuid,
                            name: user && (user.firstName && user.firstName.trim().length > 0 || user.lastName && user.lastName.trim().length > 0) ? user.firstName + ' ' + user.lastName : 'No name',
                            profilePicture: user.profilePhotoId,
                            profilePictureBlurhash: user.profilePhotoBlurhash,
                            isFollowing: req.user ? await followersService.isFollowing(req.user.id, following) : false
                        };
                    }
                }));
                res.json(users)
            }
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to get following' });
    }
};



export const getFollowers = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const query = new QueryStringParser(req.query);
        const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

        const userId = await usersService.getIdFromUuid(req.params.uuid);
        if (userId) {
            const followers = await followersService.getFollowersFromCache(userId);
            if (followers && followers.length > 0) {
                const users = await Promise.all(followers.slice(offset, offset + limit).map(async (follower: number) => {
                    const user = await usersService.getUserFromCache(follower);
                    const isBlocked = await blocksService.isBlocked(userId, follower);
                    if (user && user.isActive && !isBlocked) {
                        return {
                            uuid: user.uuid,
                            name: user && (user.firstName && user.firstName.trim().length > 0 || user.lastName && user.lastName.trim().length > 0) ? user.firstName + ' ' + user.lastName : 'No name',
                            profilePicture: user.profilePhotoId,
                            profilePictureBlurhash: user.profilePhotoBlurhash,
                            isFollowing: req.user ? await followersService.isFollowing(req.user.id, follower) : false
                        };
                    }
                }));
                res.json(users)
            }
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to get followers' });
    }
};

export const followUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const followerId = req.user!.id;
        const followingId = await usersService.getIdFromUuid(req.params.uuid);

        await followersService.followUser(followerId, followingId!);

        res.sendStatus(200);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to follow user' });
    }
};

export const unfollowUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const followerId = req.user!.id;
        const followingId = await usersService.getIdFromUuid(req.params.uuid);

        await followersService.unfollowUser(followerId, followingId!);

        res.sendStatus(200);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to unfollow user' });
    }
};