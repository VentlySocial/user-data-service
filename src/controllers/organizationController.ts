import { Request, Response } from 'express';
import organizationService from '../services/organizationService';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';
import { translateOrganization } from '../models/organization';

class OrganizationController {
  async createOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name, bio } = req.body;
      const organization = await organizationService.createOrganization(req.user!.id, name, bio);
      res.status(201).json(translateOrganization(organization));
    } catch (error) {
      res.status(500).json({ error: 'Failed to create organization' });
    }
  }

  async getOrganizationFollowers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const uuid = req.params.uuid;
      const organizationId = await organizationService.getIdFromUuid(uuid);

      if (!organizationId) {
        res.status(404).json({ error: 'Organization not found' });
        return;
      }

      const followers = await organizationService.getOrganizationFollowers(organizationId);

      const response = followers.map(async follower => {

        const user = await usersService.getUserFromCache(follower);

        return {
          id: user?.uuid,
          name: user?.lastName,
          photoId: user?.profilePhotoId,
          photoBlurhash: user?.profilePhotoBlurhash
        }
      })


      res.json(response);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve organization followers' });
    }
  }

  async getOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const uuid = req.params.uuid;

      const id = await organizationService.getIdFromUuid(uuid);

      if (!id) {
        res.status(404).json({ error: 'Organization not found' });
        return;
      }

      const organization = await organizationService.getOrganizationById(id);
      if (organization) {
        res.json(translateOrganization(organization));
      } else {
        res.status(404).json({ error: 'Organization not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to get organization' });
    }
  }

  async updateOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const [updatedCount, updatedOrganizations] = await organizationService.updateOrganization(id, req.body);
      if (updatedCount > 0) {
        res.json(updatedOrganizations[0]);
      } else {
        res.status(404).json({ error: 'Organization not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to update organization' });
    }
  }

  async deleteOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizationId = await organizationService.getIdFromUuid(req.params.uuid)


      if (!organizationService.isUserOwnerOfOrganization(req.user!.id, organizationId!)) {
        res.status(403).json({ error: 'You are not authorized to delete this organization' });
        return;
      }

      const deletedCount = await organizationService.deleteOrganization(organizationId!);
      if (deletedCount > 0) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: 'Organization not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete organization' });
    }
  }

  async getAllOrganizations(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizations = await organizationService.getAllOrganizations();
      const response = organizations.map(async organization => {
        return translateOrganization(organization);
      })
      res.json(response);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get organizations' });
    }
  }

  async followOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizationId = await organizationService.getIdFromUuid(req.params.uuid)
      const userId = req.user!.id;
      await organizationService.followOrganization(organizationId!, userId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to unfollow organization' });
      }
    }
  }

  async unfollowOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizationId = await organizationService.getIdFromUuid(req.params.uuid)
      const userId = req.user!.id;
      await organizationService.unfollowOrganization(organizationId!, userId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to unfollow organization' });
      }
    }
  }

  async inviteOwner(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizationId = parseInt(req.params.organizationId);
      const invitedUserId = parseInt(req.params.invitedUserId);
      const invitedByUserId = parseInt(req.params.invitedByUserId);
      const invitation = await organizationService.inviteOwner(organizationId, invitedUserId, invitedByUserId);
      res.status(201).json(invitation);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to invite owner' });
      }
    }
  }

  async acceptOwnerInvitation(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const invitationId = parseInt(req.params.invitationId);
      const userId = parseInt(req.params.userId);
      await organizationService.acceptOwnerInvitation(invitationId, userId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to accept owner invitation' });
      }
    }
  }
}

export default new OrganizationController();