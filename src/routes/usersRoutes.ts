import { Express } from 'express';
import authenticate, { optionalAuthenticate } from '../middlewares/auth';
import { updateUser, deactivateUser, getUser, getCurrentUser, getUsers } from '../controllers/usersController';

export default function (app: Express) {
    app.get('/me', authenticate, getCurrentUser);
    app.put('/me', authenticate, updateUser);
    app.delete('/me', authenticate, deactivateUser);
    app.get('/users/:uuid', optionalAuthenticate, getUser);
    app.get('/users', optionalAuthenticate, getUsers);
}
