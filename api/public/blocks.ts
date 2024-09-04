import { Response, NextFunction, Express } from 'express';
import authenticate, { MiddlewareRequest } from '../utils/authentication';
import Block from '../models/blocks';
import { deleteBlock, getUserBlocks } from '../services/blocks';

module.exports = function (app: Express) {

    app.get('/me/blocks', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id;

            if (userId) {
                const blocks = await getUserBlocks(userId);
                res.status(200).json(blocks || []);
            }
        } catch (error) {
            next(error);
        }
    });

    app.post('/me/blocks/:uuid', (req: MiddlewareRequest, res: Response) => {
        const userId = req.user?.id;
        const uuidToBlock = req.params.uuid;

        const userIdToUnblockNumber = parseInt(uuidToBlock);

        if (userId && userIdToUnblockNumber) {
            Block.create({
                userId: userId,
                blockedUserId: userIdToUnblockNumber
            });


            res.status(200).json({ message: 'User blocked' });
        }
    });

    app.delete('/me/blocks/:uuid', authenticate, (req: MiddlewareRequest, res: Response) => {
        const userId = req.user?.id;
        const uuidToUnblock = req.params.uuid;

        const userIdToUnblockNumber = parseInt(uuidToUnblock);

        if (userId && userIdToUnblockNumber) {
            deleteBlock(userId, userIdToUnblockNumber);

            res.status(200).json({ message: 'User unblocked' });
        }
    });
};
