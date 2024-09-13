import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import followersService from '../services/followersService';
import usersService from '../services/usersService';

export const getFollowing = async (req: AuthenticatedRequest, res: Response) => {
    const userId = parseInt(req.params.uuid);
    const following = await followersService.getFollowingFromCache(userId);
    res.json(following);
};

export const getFollowers = async (req: AuthenticatedRequest, res: Response) => {
    const userId = parseInt(req.params.uuid);
    const followers = await followersService.getFollowersFromCache(userId);
    res.json(followers);
};

export const followUser = async (req: AuthenticatedRequest, res: Response) => {
    const followerId = req.user!.id;
    const followingId = await usersService.getIdFromUuid(req.body.followingId);
    
    await followersService.followUser(followerId, followingId!);
    
    res.sendStatus(200);
};

export const unfollowUser = async (req: AuthenticatedRequest, res: Response) => {
    const followerId = req.user!.id;
    const followingId = await usersService.getIdFromUuid(req.body.followingId);
    
    await followersService.unfollowUser(followerId, followingId!);
    
    res.sendStatus(200);
};