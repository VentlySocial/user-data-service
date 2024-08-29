const express = require('express');
const authenticate = require('../utils/authentication')
const router = express.Router();

app.get('/me/blocks', authenticate, (req, res) => {
    const userId = req.user.id;
    res.status(200).json(blockedUsers[userId] || []);
});

app.post('/me/blocks/:userId', authenticate, (req, res) => {
    const currentUserId = req.user.id;
    const userIdToBlock = req.params.userId;
    blockedUsers[currentUserId] = blockedUsers[currentUserId] || [];
    blockedUsers[currentUserId].push(userIdToBlock);
    res.status(200).json({ message: 'User blocked' });
});

app.delete('/me/blocks/:userId', authenticate, (req, res) => {
    const currentUserId = req.user.id;
    const userIdToUnblock = req.params.userId;
    blockedUsers[currentUserId] = blockedUsers[currentUserId].filter(id => id != userIdToUnblock);
    res.status(200).json({ message: 'User unblocked' });
});

module.exports = router;