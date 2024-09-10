import { Express } from 'express';
import authenticate from '../middlewares/auth';
import { getFollowing, getFollowers, followUser, unfollowUser } from "../controllers/followersController";

export default function (app: Express) {
    app.get('/users/:uuid/following', authenticate, getFollowing);
    app.get('/users/:uuid/followers', authenticate, getFollowers);
    app.put('/users/:uuid/followers', authenticate, followUser);
    app.delete('/users/:uuid/followers', authenticate, unfollowUser);
}