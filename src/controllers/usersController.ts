import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';
import User, { transformUserForResponse } from '../models/user';
import userRolesService from '../services/userRolesService';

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
        const users = await usersService.getAllUsers();
        return res.status(200).json(await Promise.all(users.map(async (user: User) => await transformUserForResponse(user, req.user?.id))));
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