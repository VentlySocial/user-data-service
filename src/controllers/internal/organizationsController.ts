import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth';
import organizationService from '../../services/organizationService';
import usersService from '../../services/usersService';
import { transformToSimpleOrganization } from '../../models/organization';

export const getOrganization = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid } = req.params;

        console.log(uuid);
        
        const organizationId = await organizationService.getIdFromUuid(uuid);

        const org = await organizationService.getOrganizationById(organizationId!);
        if (!org) {
            return res.status(404).json({ message: 'Organization not found' });
        }
        return res.status(200).json(transformToSimpleOrganization(org));
    } catch (error) {
        console.log(error);
        if (error instanceof Error && error.message === 'User not found') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getOrganizations = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuids } = req.body;
        const users = await organizationService.getOrganizationsByUuids(uuids);
        return res.status(200).json(users);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getOrganizationsForUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { userId } = req.params;
        const id = await usersService.getIdFromUuid(userId);
        if (!id) {
            return res.status(404).json({ message: 'User not found' });
        }
        const organizations = await organizationService.getOrganizationsForUser(id);
        return res.status(200).json(organizations);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const followOrganization = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { userId } = req.body;
        const uuid = req.params.uuid;
        const organizationId = await organizationService.getIdFromUuid(uuid);
        const followerId = await usersService.getIdFromUuid(userId);
        const user = await organizationService.followOrganization(organizationId!, followerId!);
        return res.status(200).json(user);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}