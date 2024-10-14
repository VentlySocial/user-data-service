import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import followersService from '../services/followersService';
import usersService from '../services/usersService';
import blocksService from '../services/blocksService';

export const getMyFollowers = async (req: AuthenticatedRequest, res: Response) => {
    
};

export const getMyFollowing = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const followings = await followersService.getFollowingFromCache(userId);
    res.json(followings);
};

export const getFollowing = async (req: AuthenticatedRequest, res: Response) => {
    const userId = await usersService.getIdFromUuid(req.params.uuid);
    if(userId) {
        const followings = await followersService.getFollowingFromCache(userId);
        if(followings && followings.length > 0) {
            const users = await Promise.all(followings.map(async(following: number) => {
                const user = await usersService.getUserFromCache(following);
                const isBlocked = await blocksService.isBlocked(userId, following);
                if(user && user.isActive && !isBlocked) {
                    return {
                        uuid: user.uuid,
                        name: user.firstName && user.lastName ? user.firstName + " " + user.lastName : "",
                        profilePicture: user.profilePhotoId,
                        profilePictureBlurhash: user.profilePhotoBlurhash
                    };
                }
            }));
            res.json(users)
        }
    }

};



export const getFollowers = async (req: AuthenticatedRequest, res: Response) => {
    const userId = await usersService.getIdFromUuid(req.params.uuid);
    if(userId) {
        const followers = await followersService.getFollowersFromCache(userId);
        if(followers && followers.length > 0) {
            const users = await Promise.all(followers.map(async(follower: number) => {
                const user = await usersService.getUserFromCache(follower);
                const isBlocked = await blocksService.isBlocked(userId, follower);
                if(user && user.isActive && !isBlocked) {
                    return {
                        uuid: user.uuid,
                        name: user.firstName && user.lastName ? user.firstName + " " + user.lastName : "",
                        profilePicture: user.profilePhotoId,
                        profilePictureBlurhash: user.profilePhotoBlurhash
                    };
                }
            }));
            res.json(users)
        }
    }
}; 

export const followUser = async (req: AuthenticatedRequest, res: Response) => {
    const followerId = req.user!.id;
    const followingId = await usersService.getIdFromUuid(req.params.uuid);
    
    await followersService.followUser(followerId, followingId!);
    
    res.sendStatus(200);
};

export const unfollowUser = async (req: AuthenticatedRequest, res: Response) => {
    const followerId = req.user!.id;
    const followingId = await usersService.getIdFromUuid(req.params.uuid);
    
    await followersService.unfollowUser(followerId, followingId!);
    
    res.sendStatus(200);
};