import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth';
import organizationService from '../../services/organizationService';

export const getOrganization = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { uuid } = req.params;

        const organizationId = await organizationService.getIdFromUuid(uuid);

        const org = await organizationService.getOrganizationById(organizationId!);
        return res.status(200).json({ org });
    } catch (error) {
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
        return res.status(200).json({ users });
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};