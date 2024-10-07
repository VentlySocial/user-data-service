import { Express } from 'express';
import authenticate, { optionalAuthenticate } from '../middlewares/auth';
import { getFollowing, getFollowers, followUser, unfollowUser } from "../controllers/followersController";

export default function (app: Express) {
    app.get('/users/:uuid/following', optionalAuthenticate, getFollowing);
    app.get('/users/:uuid/followers', optionalAuthenticate, getFollowers);
    app.put('/me/followers', authenticate, followUser);
    app.delete('/me/followers', authenticate, unfollowUser);
}