import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';
import User, { transformUserForResponse } from '../models/user';
import userRolesService from '../services/userRolesService';
import { QueryValueType } from '../utils/queryStringParser';
import { QueryStringParser } from '../utils/queryStringParser';
import followersService from '../services/followersService';

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { firstName, lastName, bio, profilePhotoId, profilePhotoBlurhash, socials } = req.body;
        const user = await usersService.updateUser(req.user!.id, { firstName, lastName, bio, profilePhotoId, profilePhotoBlurhash, socials });

        return res.status(200).json(await transformUserForResponse(user, req.user!.id));
    } catch (error) {
        console.log(error);
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const deactivateUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        await usersService.deactivateUser(req.user!.id);
        return res.status(200).json({ message: 'User deactivated successfully' });
    } catch (error) {
        console.log(error);
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid } = req.params;
        const user = await usersService.getUser(uuid);

        return res.status(200).json(await transformUserForResponse(user, req.user?.id));
    } catch (error) {
        console.log(error);
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const query = new QueryStringParser(req.query);
        const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
        const keyword = query.getAs<string>('keyword', QueryValueType.STRING);
        if (!keyword || keyword.length < 3) {
            return res.status(400).json({ message: 'Keyword must be at least 3 characters long' });
        }
        const users = await usersService.getUsersByKeyword(keyword, limit, offset);
        return res.status(200).json(await Promise.all(users.map(async (user: User) => await {
            uuid: user.uuid,
            name: user && (user.firstName && user.firstName.trim().length > 0 || user.lastName && user.lastName.trim().length > 0) ? user.firstName + ' ' + user.lastName : 'No name',
            profilePicture: user.profilePhotoId,
            profilePictureBlurhash: user.profilePhotoBlurhash,
            isFollowing: req.user ? await followersService.isFollowing(req.user.id, user.id) : false
        })));
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getCurrentUser = async (req: AuthenticatedRequest, res: Response) => {
    try {

        const user = req.user!;


        return res.status(200).json(await transformUserForResponse(user, user.id));
    } catch (error) {
        console.log(error);
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const addUserRole = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid } = req.params;
        const { role } = req.body;

        const userId = await usersService.getIdFromUuid(uuid);

        await userRolesService.addUserRole(userId!, role);
        return res.status(200).json({ message: 'User role added successfully' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};