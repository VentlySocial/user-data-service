import { Op } from 'sequelize';
import sequelize from "../config/db";
import { LRUCache } from 'lru-cache';
import Block from '../models/blocks';
import User from '../models/user';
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
        const result = await Block.findAll({
            attributes: [],
            include: [{
                model: User,
                as: 'blockedUser',
                attributes: ['uuid', 'firstName', 'lastName', 'profilePhotoId', 'profilePhotoBlurhash']
            }],
            where: { userId: userId }
        });

        return result.map(block => block.blockedUserId);
    }

    public async isBlocked(userId: number, blockedUserId: number) {
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
        if (this.blocksCache.has(cacheKey)) {
            return this.blocksCache.get(cacheKey);
        } else {
            const isBlocked = await Block.findOne({
                where: {
                    [Op.or]: [
                        { userId: userId, blockedUserId: blockedUserId },
                        { userId: blockedUserId, blockedUserId: userId }
                    ]
                }
            });
            const result = !!isBlocked;
            this.blocksCache.set(cacheKey, result);
            return result;
        }
    }

    public async deleteBlock(userId: number, blockedUserId: number) {
        await Block.destroy({ where: { userId: userId, blockedUserId: blockedUserId } });
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
        this.blocksCache.delete(cacheKey);
    }

    public async createBlock(userId: number, blockedUserId: number) {
        await Block.create({
            userId,
            blockedUserId
        });
        const cacheKey = this.getCacheKeyForIsBlocked(userId, blockedUserId);
        this.blocksCache.set(cacheKey, true);
    }
}

export default new BlocksService();