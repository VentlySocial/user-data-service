import User from "../models/user";
import { cache } from "../utils/cache";
import { Request, Response } from 'express';

export const getUserFromCache = async (userId: number) => {
    const cacheKey = getCacheKeyForUserId(userId);
    if(cache.has(cacheKey)) {
        const user = cache.get(cacheKey);
        return user
    } else {
        const user = await User.findByPk(userId);
        if(user) {
            cache.set(cacheKey, user.toJSON());
            return user;
        }
    }
}

export const removeUserFromCache = (userId: number): void => {
    const cacheKey = getCacheKeyForUserId(userId);
    cache.delete(cacheKey);
}

export const getIdFromUuid = async (uuid: string) => {
    const cacheKey = getCacheKeyForUuid(uuid);
    if(cache.has(cacheKey) ) {
        // convert the string to a number
        const userId = parseInt(cache.get(cacheKey)?.[0] ?? '0');
        return userId
    } else {
        const id = await User.findOne({
            attributes: ['id'],
            where: { uuid },
        }).then(user => user?.id);
        if(id) {
            cache.set(cacheKey, [id.toString()]);
            return id;
        }
    }
}

const getCacheKeyForUuid = (uuid: string): string => {
    return `uuid:${uuid}`;
}

const getCacheKeyForUserId = (userId: number): string=> {
    return `user:${userId}`;
}

export const updateUser = async (req: Request, res: Response) => {
    const { uuid, ...updateData } = req.body;
    const user = await User.findOne({ where: { uuid } });
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    await user.update(updateData);
    removeUserFromCache(user.id);
    return res.status(200).json({ message: 'User updated successfully' });
};

export const deactivateUser = async (req: Request, res: Response) => {
    const { uuid } = req.body;
    const user = await User.findOne({ where: { uuid } });
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    await user.update({ isActive: false });
    removeUserFromCache(user.id);
    return res.status(200).json({ message: 'User deactivated successfully' });
};

export const getUser = async (req: Request, res: Response) => {
    const { uuid } = req.params;
    const userId = await getIdFromUuid(uuid) ?? -1;
    const user = await getUserFromCache(userId);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ user });
};
