import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid, ...updateData } = req.body;
        const user = await usersService.updateUser(uuid, updateData);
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
        const { uuid } = req.body;
        await usersService.deactivateUser(uuid);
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
