import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import blocksService from '../services/blocksService';
import usersService from '../services/usersService';

export const getBlocks = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const blocks = await blocksService.getUserBlocks(userId);
        res.json(blocks);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to get blocks' });
    }
};

export const createBlock = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const blockedUserId = await usersService.getIdFromUuid(req.params.uuid);
        if(blockedUserId) {
        await blocksService.createBlock(userId, blockedUserId);
            res.sendStatus(200);
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to block user' });
    }
};

export const removeBlock = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user!.id;
        const blockedUserId = await usersService.getIdFromUuid(req.params.uuid);
        if(blockedUserId) {
        await blocksService.deleteBlock(userId, blockedUserId);
            res.sendStatus(200);
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Failed to unblock user' });
    }
};