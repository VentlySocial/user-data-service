import { Express } from 'express';
import authenticate from '../../middlewares/auth';
import { getUser, getUsers } from '../../controllers/internal/usersController';
import { internalAuth } from '../../middlewares/internalAuth';

export default function (app: Express) {
    app.get('/internal/users/:uuid', authenticate, internalAuth, getUser);
    app.post('/internal/users/batch', authenticate, internalAuth, getUsers);
}
