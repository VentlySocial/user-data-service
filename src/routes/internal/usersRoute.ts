import { Express } from 'express';
import authenticate from '../../middlewares/auth';
<<<<<<< Updated upstream
import { createUserForPhoneNumber, getUser, getUserByPhoneNumber, getUsers, followUser, getBatchIsFollowing } from '../../controllers/internal/usersController';
=======
import { createUserForPhoneNumber, getUser, getUserByPhoneNumber, getUsers, followUser, searchUsers } from '../../controllers/internal/usersController';
>>>>>>> Stashed changes
import { internalAuth } from '../../middlewares/internalAuth';

export default function (app: Express) {
    app.get('/internal/users/:uuid', authenticate, internalAuth, getUser);
    app.post('/internal/users/batch', authenticate, internalAuth, getUsers);
    app.get('/internal/users', authenticate, internalAuth, getUserByPhoneNumber);
    app.post('/internal/users', authenticate, internalAuth, createUserForPhoneNumber);
    app.post('/internal/users/:uuid/followers', authenticate, internalAuth, followUser);
    app.post('/internal/followers', authenticate, internalAuth, getBatchIsFollowing);
}
