import { Express } from 'express';
import organizationController from '../controllers/organizationController';
import authenticate, { optionalAuthenticate } from '../middlewares/auth';

export default function (app: Express) {
    app.post('/organizations', authenticate, organizationController.createOrganization);
    app.get('/organizations/:uuid', optionalAuthenticate, organizationController.getOrganization);
    app.get('/organizations/:uuid/followers', optionalAuthenticate, organizationController.getOrganizationFollowers);
    app.put('/organizations/:uuid', authenticate, organizationController.updateOrganization);
    app.delete('/organizations/:uuid', authenticate, organizationController.deleteOrganization);
    app.get('/organizations', optionalAuthenticate, organizationController.getAllOrganizationsForCity);
    app.delete('/organizations/:uuid/followers', authenticate, organizationController.unfollowOrganization);
    app.post('/organizations/:uuid/followers', authenticate, organizationController.followOrganization);
    app.post('/organizations/:uuid/owners/:userId', authenticate, organizationController.inviteOwner);
    app.post('/organizations/:uuid/owners', authenticate, organizationController.respondToOwnerInvitation);
    app.get('/me/organizations', authenticate, organizationController.getMyOrganizations);
}
