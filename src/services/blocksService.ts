import { QueryTypes } from 'sequelize';
import sequelize from "../config/db";
import { cache } from "../utils/cache";
class BlocksService {
    private getCacheKeyForIsBlocked(userId: number, blockedUserId: number): string {
        return `isBlocked:${userId}:${blockedUserId}`;
    }

    public async getUserBlocks(userId: number) {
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

    public async isBlocked(userId: number, blockedUserId: number) {
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
        if (cache.has(cacheKey)) {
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
            return isBlocked.length > 0;
        }
    }

    public async deleteBlock(userId: number, blockedUserId: number) {
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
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