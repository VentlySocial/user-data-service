import { Express } from 'express';
import authenticate from '../../middlewares/auth';
import { internalAuth } from '../../middlewares/internalAuth';
import { getOrganization, getOrganizations, getOrganizationsForUser, followOrganization } from '../../controllers/internal/organizationsController';
export default function (app: Express) {
    app.get('/internal/organizations/:uuid', authenticate, internalAuth, getOrganization);
    app.post('/internal/organizations/batch', authenticate, internalAuth, getOrganizations);
    app.get('/internal/users/:userId/organizations', authenticate, internalAuth, getOrganizationsForUser);
    app.post('/internal/organizations/:uuid/followers', authenticate, internalAuth, followOrganization);
}
