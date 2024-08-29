import express, {Request, Response} from 'express';
import { CognitoIdentityProviderClient, AdminCreateUserCommand } from "@aws-sdk/client-cognito-identity-provider";

import User from '../models/user';

import { AuthenticatedRequest } from '../utils/authentication';
import { UUIDV4 } from 'sequelize';
const authenticate = require('../utils/authentication')

const router = express.Router();

router.post('/users', async (req, res) => {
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
        id: UUIDV4(),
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

router.put('/me', authenticate, (req: Request, res: Response) => {
    const updatedData = req.body;
    const userId = (req as AuthenticatedRequest).user.id;
    // Can you add code to update the user in Sequelize with updatedData
    User.update({ ...updatedData }, { where: { id: userId } });
    res.status(200).json({ message: 'User profile updated successfully' });
});

router.delete('/me', authenticate, (req, res) => {
    const userId = (req as AuthenticatedRequest).user.id;
    // Can you add code to update USER'S property in Sequelize to set isActive to false
    User.update({ isActive: false }, { where: { id: userId } });
    res.status(200).json({ message: 'User account deactivated' });
});


router.get('/users/:userId', authenticate, (req, res) => {
    const { userId } = req.params;
    // Can you add code to get the user from Sequelize and return the user
    const user = User.findByPk(userId);
    if (user) {
        res.status(200).json(user);
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

module.exports = router;