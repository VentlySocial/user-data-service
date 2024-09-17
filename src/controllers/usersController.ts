import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { ...updateData } = req.body;
        const user = await usersService.updateUser(req.user!.id, updateData);
        return res.status(200).json({ message: 'User updated successfully', user });
    } catch (error) {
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
        return res.status(200).json({ user });
    } catch (error) {
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const users = await usersService.getUsers();
        return res.status(200).json({ users });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getCurrentUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        return res.status(200).json(req.user?.transformForResponse(true));
    } catch (error) {
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};