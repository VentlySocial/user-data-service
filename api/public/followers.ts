const express = require('express');
const authenticate = require('../utils/authentication')
const router = express.Router();

router.get('/users/:userId/following', authenticate, (req, res) => {
    const { userId } = req.params;
    res.status(200).json(followers[userId] || []);
});

router.get('/users/:userId/followers', authenticate, (req, res) => {
    const { userId } = req.params;
    const result = Object.keys(followers).filter(follower => followers[follower].includes(userId));
    res.status(200).json(result);
});

router.put('/users/:userId/followers', authenticate, (req, res) => {
    const currentUserId = req.user.id;
    const userIdToFollow = req.params.userId;
    followers[currentUserId] = followers[currentUserId] || [];
    followers[currentUserId].push(userIdToFollow);
    res.status(200).json({ message: 'User has been followed' });
});

router.delete('/users/:userId/followers', authenticate, (req, res) => {
    const currentUserId = req.user.id;
    const userIdToUnfollow = req.params.userId;
    followers[currentUserId] = followers[currentUserId].filter(id => id != userIdToUnfollow);
    res.status(200).json({ message: 'User has been unfollowed' });
});

module.exports = router;