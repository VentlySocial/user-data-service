import { QueryTypes } from 'sequelize';
import sequelize from "../config/db";
import { LRUCache } from 'lru-cache';
import Block from '../models/blocks';
class BlocksService {
    constructor() {
        Block.sync();
    }

    private blocksCache = new LRUCache<string, boolean>({
        max: 1000000
    });

    private getCacheKeyForIsBlocked(userId: number, blockedUserId: number): string {
        return `isBlocked:${userId}:${blockedUserId}`;
    }

    public async getUserBlocks(userId: number) {
        const query = `
            SELECT u.uuid, u.firstName, u.lastName, u.profilePhotoId, u.profilePhotoBlurhash
            FROM blocks b
            INNER JOIN users u ON b.blockedUserId = u.id
            WHERE b.userId = :userId AND u.isActive = true
        `;
        const result = await sequelize.query(query, {
            replacements: { userId },
            type: QueryTypes.SELECT
        });
        return result;
    }

    public async isBlocked(userId: number, blockedUserId: number) {
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
        if (this.blocksCache.has(cacheKey)) {
            return this.blocksCache.get(cacheKey);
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
            const result = isBlocked.length > 0;
            this.blocksCache.set(cacheKey, result);
            return result;
        }
    }

    public async deleteBlock(userId: number, blockedUserId: number) {
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
        this.blocksCache.delete(cacheKey);
        const query = `
            DELETE FROM blocks
            WHERE userId = :userId AND blockedUserId = :blockedUserId
        `;
        await sequelize.query(query, {
            replacements: { userId, blockedUserId },
            type: QueryTypes.DELETE
        });
    }

    public async createBlock(userId: number, blockedUserId: number) {
        const query = `
            INSERT INTO blocks (userId, blockedUserId, isActive)
            VALUES (:userId, :blockedUserId, true)
            ON CONFLICT (userId, blockedUserId) DO UPDATE
            SET isActive = EXCLUDED.isActive
        `;
        await sequelize.query(query, {
            replacements: { userId, blockedUserId },
            type: QueryTypes.INSERT
        });
    }
}

export default new BlocksService();