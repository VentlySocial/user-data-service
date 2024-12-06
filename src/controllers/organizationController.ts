import { Request, Response } from 'express';
import organizationService from '../services/organizationService';
import { AuthenticatedRequest } from '../middlewares/auth';
import usersService from '../services/usersService';
import Organization, { translateOrganization } from '../models/organization';
import { v4 as uuidv4 } from 'uuid';
import { NewOrganization } from '../models/newOrganization';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';
import followersService from '../services/followersService';

class OrganizationController {
  async createOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {

      const org = {
        name: req.body.name,
        uuid: uuidv4().toString(),
        bio: req.body.bio,
        profilePhotoId: req.body.profilePhotoId,
        profilePhotoBlurhash: req.body.profilePhotoBlurhash,
        cityId: req.body.cityId,
        address: req.body.address,
        location: req.body.location
      };

      console.log(org)

      const organization = await organizationService.createOrganization(org);


      const socials = req.body.socials;
      console.log(socials)
      for (const social of socials) {
        await organizationService.addOrganizationSocial(organization.id, social.platform, social.username);
      }

      await organizationService.addOrganizationOwner(organization.id, req.user!.id);

      res.status(201).json(await translateOrganization(organization, req.user!.id));
    } catch (error) {
      console.log(error)

      res.status(500).json({ error: 'Failed to create organization' });
    }
  }

  async getOrganizationFollowers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const query = new QueryStringParser(req.query);
      const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

      const uuid = req.params.uuid;
      const organizationId = await organizationService.getIdFromUuid(uuid);

      if (!organizationId) {
        res.status(404).json({ error: 'Organization not found' });
        return;
      }

      const followers = await organizationService.getOrganizationFollowers(organizationId);

      console.log(followers)

      const response = await Promise.all(followers.slice(offset, offset + limit).map(async follower => {

        const user = await usersService.getUserFromCache(follower);

        return {
          uuid: user?.uuid,
          name: user && (user.firstName && user.firstName.trim().length > 0 || user.lastName && user.lastName.trim().length > 0) ? user.firstName + ' ' + user.lastName : 'No name',
          profilePicture: user?.profilePhotoId,
          profilePictureBlurhash: user?.profilePhotoBlurhash,
          isFollowing: req.user && user ? await followersService.isFollowing(req.user.id, user?.id) : false
        }
      }))

      res.json(response);
    } catch (error) {
      console.log(error);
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
        res.json(await translateOrganization(organization, req.user?.id));
      } else {
        res.status(404).json({ error: 'Organization not found' });
      }
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: 'Failed to get organization' });
    }
  }

  async updateOrganization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {

      const id = await organizationService.getIdFromUuid(req.params.uuid)

      if (!id) {
        res.status(404).json({ error: 'Organization not found' });
        return;
      }

      if (!organizationService.isUserOwnerOfOrganization(req.user!.id, id!)) {
        res.status(403).json({ error: 'You are not authorized to update this organization' });
        return;
      }

      const org: Partial<Organization> = {
        name: req.body.name,
        bio: req.body.bio,
        profilePhotoId: req.body.profilePhotoId,
        profilePhotoBlurhash: req.body.profilePhotoBlurhash,
        cityId: req.body.cityId,
        address: req.body.address,
        location: req.body.location
      };

      await organizationService.updateOrganization(id, org);
      res.status(200).send();
    } catch (error) {
      console.log(error);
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
      console.log(error);
      res.status(500).json({ error: 'Failed to delete organization' });
    }
  }

  async getAllOrganizationsForCity(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {

      const query = new QueryStringParser(req.query);
      const cityId = query.getAs<string>('cityId', QueryValueType.STRING);
      const keyword = query.getAs<string>('keyword', QueryValueType.STRING);

      if (!cityId) {
        res.status(400).json({ error: 'City ID is required' });
        return;
      }

      const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

      const organizations = await organizationService.getAllOrganizationsForCity(cityId, keyword, limit, offset);
      const response = await Promise.all(organizations.map(async organization => {
        return await translateOrganization(organization, req.user?.id);
      }))
      res.json(response);
    } catch (error) {
      console.log(error);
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
      console.log(error);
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
      console.log(error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to unfollow organization' });
      }
    }
  }

  async inviteOwner(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizationId = await organizationService.getIdFromUuid(req.params.uuid);
      const invitedUserId = await usersService.getIdFromUuid(req.params.userId);
      const invitedByUserId = req.user!.id;

      if (!organizationService.isUserOwnerOfOrganization(invitedByUserId, organizationId!)) {
        res.status(403).json({ error: 'You are not authorized to invite owners to this organization' });
        return;
      }

      const invitation = await organizationService.inviteOwner(organizationId!, invitedUserId!, invitedByUserId!);
      if (invitation) {
        res.status(201).send();
      } else {
        res.status(400).json({ error: 'Failed to invite owner' });
      }
    } catch (error) {
      console.log(error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to invite owner' });
      }
    }
  }

  async respondToOwnerInvitation(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const organizationId = await organizationService.getIdFromUuid(req.params.uuid);
      const invitedUserId = req.user!.id;
      const accepted = req.body.accepted === true;;

    
      await organizationService.respondToOwnerInvitation(organizationId!, invitedUserId, accepted);
      res.status(204).send();
    } catch (error) {
      console.log(error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Failed to accept owner invitation' });
      }
    }
  }

  async getMyOrganizations(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {

      const query = new QueryStringParser(req.query);

      const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
    
      const organizations = await organizationService.getMyOrganizationIds(req.user!.id, limit, offset);

      const response = await Promise.all(organizations.map(async (organizationId) => {
        const organization = await organizationService.getOrganizationById(organizationId);
        if (organization) {
          return await translateOrganization(organization, req.user!.id);
        }
        return null;
      }));
      res.json(response.filter((org): org is Organization => org !== null));
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: 'Failed to get my organizations' });
    }
  }

  async getUserOrganizations(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = await usersService.getIdFromUuid(req.params.uuid);

  const query = new QueryStringParser(req.query);

  const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10000);
  const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

  const organizationIds = await organizationService.getMyFollowedOrganizationIds(userId!, limit, offset);

  const organizations = await Promise.all(organizationIds.map(async (organizationId) => {
    const organization = await organizationService.getOrganizationById(organizationId);
    if (organization) {
      return await translateOrganization(organization, req.user?.id);
    }
    return null;
  }));

      res.json(organizations.filter((organization): organization is Organization => organization !== null));
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: 'Failed to get user organizations' });
    }
  }
}

export default new OrganizationController();