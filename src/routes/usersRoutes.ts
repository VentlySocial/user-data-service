import { Express } from 'express';
import authenticate from '../middlewares/auth';
import { updateUser, deactivateUser, getUser, getCurrentUser, getUsers } from '../controllers/usersController';

export default function (app: Express) {
    app.get('/me', authenticate, getCurrentUser);
    app.put('/me', authenticate, updateUser);
    app.delete('/me', authenticate, deactivateUser);
    app.get('/users/:uuid', authenticate, getUser);
    app.get('/users', authenticate, getUsers);
}
