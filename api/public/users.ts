import { Express, Response } from 'express';
import { CognitoIdentityProviderClient, AdminCreateUserCommand } from "@aws-sdk/client-cognito-identity-provider";

import User from '../models/user';

import authenticate, { MiddlewareRequest } from '../utils/authentication';
import { getIdFromUuid, getUserFromCache, removeUserFromCache } from '../services/users';

module.exports = function (app: Express) {


    app.post('/users', async (req, res, next) => {
        const user = req.body;

        // add code using aws-sdk to create a cognito user
        const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
        const params = {
            UserPoolId: process.env.COGNITO_CLIENT_ID,
            Username: user.username,
            UserAttributes: [
                { Name: 'email', Value: user.email },
                { Name: 'phone_number', Value: user.phoneNumber },
                { Name: 'name', Value: user.name },
            ]
        };
        const command = new AdminCreateUserCommand(params);

        const createdUser = await cognitoClient.send(command);
        const cognitoUserId = createdUser?.User?.Username;

        User.create({
            cognitoUserId: cognitoUserId,
            username: user.username,
            name: user.name,
            bio: user.bio,
            profilePhotoId: user.profilePhotoId,
            phoneNumber: user.phoneNumber,
            email: user.email,
            isActive: user.isActive
        })
        res.status(201).json({ message: 'User created successfully' });
    });

    app.put('/me', authenticate, (req: MiddlewareRequest, res: Response, next) => {
        const updatedData = req.body;
        const userId = req.user?.id;

        if (userId) {
            User.update({ ...updatedData }, { where: { id: userId } });
            removeUserFromCache(userId);
            res.status(200).json({ message: 'User profile updated successfully' });
        }
    });

    app.delete('/me', authenticate, (req: MiddlewareRequest, res: Response, next) => {
        const userId = req.user?.id;
        if (userId) {
            User.update({ isActive: false }, { where: { id: userId } });
            removeUserFromCache(userId);
            res.status(200).json({ message: 'User account deactivated' });
        }
    });

    app.get('/users/:uuid', authenticate, async (req: MiddlewareRequest, res: Response, next) => {
        const { uuid } = req.params;
        const userId = await getIdFromUuid(uuid);

        if (userId) {
            const user = getUserFromCache(userId);
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    });

};