import { QueryTypes } from 'sequelize'; // Ensure QueryTypes is imported
import sequelize from "../config/db";
import { cache } from "../utils/cache";
import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';

// create a join function that joins the blocks table with the users table and gets the user's full name, username, and imageUrl
export const getUserBlocks = async (userId: number) => {
    const query = `
        SELECT u.uuid, u.fullName, u.username, u.profilePhotoId, u.profilePhotoBlurhash
        FROM blocks b
        JOIN users u ON b.blockedUserId = u.id
        WHERE b.userId = :userId AND b.isActive = true
    `;
    const result = await sequelize.query(query, {
        replacements: { userId },
        type: QueryTypes.SELECT
    });
    return result;
}   

export const isBlocked = async (userId: number, blockedUserId: number) => {
    const cacheKey = getCacheKeyForIsBlocked(userId, blockedUserId);
    if(cache.has(cacheKey)) {
        return cache.get(cacheKey);
    } else {
        const query = `
        SELECT * FROM blocks
        WHERE (userId = :userId AND blockedUserId = :blockedUserId)
           OR (userId = :blockedUserId AND blockedUserId = :userId)
        `;
        const isBlocked = await sequelize.query(query, {
            replacements: { userId, blockedUserId },
            type: QueryTypes.SELECT
        });
        //cache.set(cacheKey, isBlocked.toString());
        return isBlocked.length > 0;
    }
}

export const deleteBlock = async (userId: number, blockedUserId: number) => {
    const cacheKey = getCacheKeyForIsBlocked(userId, blockedUserId);
    cache.delete(cacheKey);
    const query = `
        DELETE FROM blocks
        WHERE userId = :userId AND blockedUserId = :blockedUserId
    `;
    await sequelize.query(query, {
        replacements: { userId, blockedUserId },    
        type: QueryTypes.DELETE
    });
}

export const getBlocks = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id; // Assuming the user object is attached to the request by the authenticate middleware
    const blocks = await getUserBlocks(userId);
    res.json(blocks);
};

export const createBlock = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const blockedUserId = parseInt(req.params.uuid);
    
    const query = `
        INSERT INTO blocks (userId, blockedUserId, isActive)
        VALUES (:userId, :blockedUserId, true)
        ON CONFLICT (userId, blockedUserId) DO UPDATE
        SET isActive = true
    `;
    
    await sequelize.query(query, {
        replacements: { userId, blockedUserId },
        type: QueryTypes.INSERT
    });
    
    const cacheKey = getCacheKeyForIsBlocked(userId, blockedUserId);
    cache.delete(cacheKey);
    
    res.sendStatus(200);
};

export const removeBlock = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    const blockedUserId = parseInt(req.params.uuid);
    
    await deleteBlock(userId, blockedUserId);
    
    res.sendStatus(200);
};

const getCacheKeyForIsBlocked = (userId: number, blockedUserId: number) => {
    if(userId < blockedUserId) {
        return `isBlocked:${userId}:${blockedUserId}`;
    }
    return `isBlocked:${blockedUserId}:${userId}`;
}