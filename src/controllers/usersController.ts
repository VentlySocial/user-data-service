import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';
import UserSocial from '../models/userSocial';
import Following from '../models/following';
import followersService from '../services/followersService';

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

        const response = {
            uuid: user.uuid,
            name: user.firstName + ' ' + user.lastName,
            photo: user.profilePhotoId,
            photoBlurHash: user.profilePhotoBlurhash,
            socials: (await usersService.getUserSocials(user.id)).map((social: UserSocial) => ({
                type: social.socialTypeId,
                username: social.username
            })),
            bio: user.bio,
            follower_count: await followersService.getNumberOfFollowers(user.id),
            following_count: await followersService.getNumberOfFollowing(user.id)
        }
        return res.status(200).json({ response });
    } catch (error) {
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const users = await usersService.getAllUsers();
        return res.status(200).json({ users });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getCurrentUser = async (req: AuthenticatedRequest, res: Response) => {
    try {

        const user = req.user!;

        const response = {
            uuid: user.uuid,
            name: user.firstName + ' ' + user.lastName,
            photo: user.profilePhotoId,
            photoBlurHash: user.profilePhotoBlurhash,
            socials: (await usersService.getUserSocials(user.id)).map((social: UserSocial) => ({
                type: social.socialTypeId,
                username: social.username
            })),
            bio: user.bio,
            follower_count: await followersService.getNumberOfFollowers(user.id),
            following_count: await followersService.getNumberOfFollowing(user.id)
        }

        return res.status(200).json(response);
    } catch (error) {
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};