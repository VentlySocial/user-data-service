import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth';
import usersService from '../../services/usersService';
import followersService from '../../services/followersService';
import userRolesService from '../../services/userRolesService';

export const getUserByPhoneNumber = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { phoneNumber } = req.body;
        const user = await usersService.getUserByPhoneNumber(phoneNumber);
        return res.status(200).json({ user });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const createUserForPhoneNumber = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { phoneNumber, firstName, lastName } = req.body;
        const user = await usersService.createUserForPhoneNumber(phoneNumber, firstName, lastName);
        return res.status(200).json({ user });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid } = req.params;
        const user = await usersService.getUser(uuid);
        const roles = await userRolesService.getUserRoles(user.id);
        const userPoco = {
            id: user.id,
            uuid: user.uuid,
            firstName: user.firstName,
            lastName: user.lastName,
            phoneNumber: user.phoneNumber,
            bio: user.bio,
            profilePhotoId: user.profilePhotoId,
            profilePhotoBlurhash: user.profilePhotoBlurhash,
            isActive: user.isActive,
            isAdmin: roles.includes(1),
            roles: roles
        };

        const response = { userPoco };
        return res.status(200).json(response);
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
        const { uuids } = req.body;
        const users = await usersService.getUsers(uuids);
        return res.status(200).json(users);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const followUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { followerId } = req.body;
        const uuid = req.params.uuid;

        const followerIdFromUuid = await usersService.getIdFromUuid(followerId)
        const userIdFromUuid = await usersService.getIdFromUuid(uuid);

       
        if(userIdFromUuid && followerIdFromUuid) {
            const isFollowing = await followersService.isFollowing(followerIdFromUuid, userIdFromUuid)
            if(!isFollowing && (userIdFromUuid !== followerIdFromUuid)) {
                await followersService.followUser(followerIdFromUuid, userIdFromUuid);
            }
        }
        return res.status(200).json({ message: 'User followed' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}