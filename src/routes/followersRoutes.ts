import { Express } from 'express';
import authenticate, { optionalAuthenticate } from '../middlewares/auth';
import { getFollowing, getFollowers, getMyFollowing, getMyFollowers, followUser, unfollowUser } from "../controllers/followersController";

export default function (app: Express) {
    app.get('/me/followers', optionalAuthenticate, getMyFollowers);
    app.get('/me/following', optionalAuthenticate, getMyFollowing);
    app.get('/users/:uuid/following', optionalAuthenticate, getFollowing);
    app.get('/users/:uuid/followers', optionalAuthenticate, getFollowers);
    app.put('/users/:uuid/followers', authenticate, followUser);
    app.delete('/users/:uuid/followers', authenticate, unfollowUser);
}
