import { getFollowersFromCache, getFollowingFromCache, removeFollowerFromCache, removeFollowingFromCache } from "../services/followers";
import { getIdFromUuid } from "../services/users";
import Following from "../models/following";
import authenticate,{ MiddlewareRequest } from "../utils/authentication";
import { Response, Express } from 'express';

const express = require('express');

module.exports = function (app: Express) {

    app.get('/users/:uuid/following', authenticate,async (req: MiddlewareRequest, res: Response) => {
        const { uuid } = req.params;
        const userId = await getIdFromUuid(uuid);

        if (userId) {
            const followers = getFollowingFromCache(userId);
            res.status(200).json(followers || []);
        }
    });

    app.get('/users/:uuid/followers', authenticate, async (req: MiddlewareRequest, res: Response) => {
        const { uuid } = req.params;
        const userId = await getIdFromUuid(uuid);

        if (userId) {
            const following = getFollowersFromCache(userId);
            res.status(200).json(following || []);
        }
    });

    app.put('/users/:uuid/followers', authenticate, async (req: MiddlewareRequest, res: Response) => {
        const userId = req.user!.id;
        const userUuidToFollow = req.params.uuid;
        const userIdToFollow = await getIdFromUuid(userUuidToFollow);

        if (userIdToFollow) {
            try {
                Following.create({
                    userId: userId,
                    followingId: userIdToFollow
                });

                // Clear the cache for both users
                removeFollowingFromCache(userId);
                removeFollowerFromCache(userIdToFollow);

                res.status(200).json({ message: 'User has been followed' });
            } catch (error) {
                console.error('Error following user:', error);
                res.status(500).json({ message: 'An error occurred while following the user' });
            }

        }
    });

    app.delete('/users/:uuid/followers', authenticate, async (req: MiddlewareRequest, res: Response) => {
        const userId = req.user!.id;
        const userUuidToUnfollow = req.params.uuid;
        const userIdToUnfollow = await getIdFromUuid(userUuidToUnfollow);

        if (userIdToUnfollow) {
            try {
                Following.destroy({
                    where: {
                        userId: userId,
                        followingId: userIdToUnfollow
                    }
                });

                // Clear the cache for both users
                removeFollowingFromCache(userId);
                removeFollowerFromCache(userIdToUnfollow);

                res.status(200).json({ message: 'User has been unfollowed' });
            } catch (error) {
                console.error('Error unfollowing user:', error);
                res.status(500).json({ message: 'An error occurred while unfollowing the user' });
            }
        }
    });

};