import { Express } from 'express';
import authenticate, { optionalAuthenticate } from '../middlewares/auth';
import adminAuthenticate from '../middlewares/adminAuth';
import { updateUser, deactivateUser, getUser, getCurrentUser, getUsers, addUserRole } from '../controllers/usersController';
import organizationController from '../controllers/organizationController';
export default function (app: Express) {
    app.get('/me', authenticate, getCurrentUser);
    app.put('/me', authenticate, updateUser);
    app.delete('/me', authenticate, deactivateUser);
    app.get('/users/:uuid', optionalAuthenticate, getUser);
    app.get('/users', optionalAuthenticate, getUsers);
    app.post('/users/:uuid/roles', authenticate, adminAuthenticate, addUserRole);
    app.get('/users/:uuid/organizations', optionalAuthenticate, organizationController.getUserOrganizations);
}
