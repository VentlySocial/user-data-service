import { getFollowersFromCache, getFollowingFromCache, removeFollowerFromCache, removeFollowingFromCache } from "../helpers/followers";
import { getIdFromUuid, removeUserFromCache } from "../helpers/users";
import Following from "../models/following";

const express = require('express');
const authenticate = require('../utils/authentication')
const router = express.Router();

router.get('/users/:uuid/following', authenticate, (req, res) => {
    const { uuid } = req.params;
    const id = getIdFromUuid(uuid);
    const followers = getFollowingFromCache(id);
    res.status(200).json(followers || []);
});

router.get('/users/:uuid/followers', authenticate, (req, res) => {
    const { uuid } = req.params;
    const id = getIdFromUuid(uuid);
    const following = getFollowersFromCache(id);
    res.status(200).json(following || []);
});

router.put('/users/:uuid/followers', authenticate, (req, res) => {
    const userId = req.user.id;
    const userUuidToFollow = req.params.uuid;

    const userIdToFollow = getIdFromUuid(userUuidToFollow);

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

    res.status(200).json({ message: 'User has been followed' });
});

router.delete('/users/:uuid/followers', authenticate, (req, res) => {
    const userId = req.user.id;
    const userUuidToUnfollow = req.params.uuid;


    const userIdToUnfollow = getIdFromUuid(userUuidToUnfollow);


    // Write code that uses Sequelize and LRU cache functions to delete a follower using the Following model
    Following.destroy({
        where: {
            userId: userId,
            followingId: userIdToUnfollow
        }
    });

    removeFollowingFromCache(userId);
    removeFollowerFromCache(userIdToUnfollow);

    res.status(200).json({ message: 'User has been unfollowed' });
});

module.exports = router;