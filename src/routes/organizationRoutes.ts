import { Express } from 'express';
import organizationController from '../controllers/organizationController';
import authenticate from '../middlewares/auth';

export default function (app: Express) {
    app.post('/organizations', authenticate, organizationController.createOrganization);
    app.get('/organizations/:uuid', authenticate, organizationController.getOrganization);
    app.get('/organizations/:uuid/followers', authenticate, organizationController.getOrganizationFollowers);
    app.put('/organizations/:uuid', authenticate, organizationController.updateOrganization);
    app.delete('/organizations/:uuid', authenticate, organizationController.deleteOrganization);
    app.get('/organizations', authenticate, organizationController.getAllOrganizations);
    app.delete('/organizations/:uuid/followers', authenticate, organizationController.unfollowOrganization);
    app.post('/organizations/:uuid/followers', authenticate, organizationController.followOrganization);
}