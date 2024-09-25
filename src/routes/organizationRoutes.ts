import { Express } from 'express';
import organizationController from '../controllers/organizationController';
import authenticate from '../middlewares/auth';

export default function (app: Express) {
    app.post('/organizations', authenticate, organizationController.createOrganization);
    app.get('/organizations/:id', authenticate, organizationController.getOrganization);
    app.put('/organizations/:id', authenticate, organizationController.updateOrganization);
    app.delete('/organizations/:id', authenticate, organizationController.deleteOrganization);
    app.get('/organizations', authenticate, organizationController.getAllOrganizations);
    app.delete('/organizations/:id/followers/:userId', authenticate, organizationController.unfollowOrganization);
}