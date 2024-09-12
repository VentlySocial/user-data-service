import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import blocksService from '../services/blocksService';

export const getBlocks = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const blocks = await blocksService.getUserBlocks(userId);
    res.json(blocks);
};

export const createBlock = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const blockedUserId = parseInt(req.params.uuid);
    
    await blocksService.createBlock(userId, blockedUserId);
    
    res.sendStatus(200);
};

export const removeBlock = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const blockedUserId = parseInt(req.params.uuid);
    
    await blocksService.deleteBlock(userId, blockedUserId);
    
    res.sendStatus(200);
};