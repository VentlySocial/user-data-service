import express , { Express } from 'express';
const authenticate = require('../utils/authentication')
const router = express.Router();

interface AuthenticatedRequest extends Request {
    user: { id: string };
  }

// Add this line to define blockedUsers
const blockedUsers: { [key: string]: string[] } = {};

router.get('/me/blocks', authenticate, (req, res) => {
    const userId = req.user.id;
    res.status(200).json(blockedUsers[userId] || []);
});

router.post('/me/blocks/:userId', authenticate, (req, res) => {
    const currentUserId = req.user.id;
    const userIdToBlock = req.params.userId;
    blockedUsers[currentUserId] = blockedUsers[currentUserId] || [];
    blockedUsers[currentUserId].push(userIdToBlock);
    res.status(200).json({ message: 'User blocked' });
});

router.delete('/me/blocks/:userId', authenticate, (req, res) => {
    const currentUserId = req.user.id;
    const userIdToUnblock = req.params.userId;
    blockedUsers[currentUserId] = blockedUsers[currentUserId].filter(id => id != userIdToUnblock);
    res.status(200).json({ message: 'User unblocked' });
});

module.exports = router;