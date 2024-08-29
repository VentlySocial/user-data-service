import express , { Response } from 'express';
import { MiddlewareRequest } from '../utils/authentication';
const authenticate = require('../utils/authentication')
const router = express.Router();

// Add this line to define blockedUsers
const blockedUsers: { [key: string]: string[] } = {};

router.get('/me/blocks',  authenticate, (req: MiddlewareRequest, res: Response) => {
    const userId = req.user?.id;
    if(userId) {
        res.status(200).json(blockedUsers[userId] || []);
    }
});

router.post('/me/blocks/:userId',  authenticate, (req: MiddlewareRequest, res: Response) => {
    const userId = req.user?.id;
    const userIdToBlock = req.params.userId;

    if(userId && userIdToBlock) {
        blockedUsers[userId] = blockedUsers[userId] || [];
        blockedUsers[userId].push(userIdToBlock);
        res.status(200).json({ message: 'User blocked' });
    }
});

router.delete('/me/blocks/:userId', authenticate, (req: MiddlewareRequest, res: Response) => {
    const userId = req.user?.id;
    const userIdToUnblock = req.params.userId;

    if(userId) {
        blockedUsers[userId] = blockedUsers[userId].filter(id => id != userIdToUnblock);
        res.status(200).json({ message: 'User unblocked' });
    }
});

module.exports = router;