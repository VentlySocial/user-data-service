import { Request, Response } from 'express';
import organizationService from '../services/organizationService';

class OrganizationController {
  async createOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { name, bio } = req.body;
      const organization = await organizationService.createOrganization(name, bio);
      res.status(201).json(organization);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create organization' });
    }
  }

  async getOrganization(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const organization = await organizationService.getOrganizationById(id);
      if (organization) {
        res.json(organization);
      } else {
        res.status(404).json({ error: 'Organization not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to get organization' });
    }
  }

  async updateOrganization(req: Request, res: Response): Promise<void> {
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

  async deleteOrganization(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const deletedCount = await organizationService.deleteOrganization(id);
      if (deletedCount > 0) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: 'Organization not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete organization' });
    }
  }

  async getAllOrganizations(req: Request, res: Response): Promise<void> {
    try {
      const organizations = await organizationService.getAllOrganizations();
      res.json(organizations);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get organizations' });
    }
  }

  async unfollowOrganization(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = parseInt(req.params.id);
      const userId = parseInt(req.params.userId);
      await organizationService.unfollowOrganization(organizationId, userId);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to unfollow organization' });
      }
    }
  }
}

export default new OrganizationController();