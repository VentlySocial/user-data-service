import authService from '../services/authService';
import { Request, Response } from 'express';
import config from '../config/config';
import usersService from '../services/usersService';
export const handleConfirmCode = async (req: Request, res: Response) => {
    try {
        const { phoneNumber, code } = req.body;
        const jwt = await authService.confirmAuthenticate(phoneNumber, code);
        res.status(200).json({ message: 'Sign up confirmed successfully', jwt: jwt });
    } catch (error) {
        console.log(error);
        res.status(400).json({ message: 'Error confirming sign up', error: error });
    }
};

export const handleSignIn = async (req: Request, res: Response) => {
    try {
        const { phoneNumber } = req.body;
        const result = await authService.beginAuthenticate(phoneNumber);
        res.status(200).json(result);
    } catch (error) {
        console.log(error);
        res.status(401).json({ message: 'Error initiating sign in', error: error });
    }
};

export const getVerificationCode = async (req: Request, res: Response) => {


    if (config.nodeEnv === 'production') {
        res.status(403).json({ message: 'Not available in production' });
    }

    try {
        const uuid = req.params.uuid;
        const userId = await usersService.getIdFromUuid(uuid);
        if (!userId) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        const verificationCode = await authService.getVerificationCode(userId);
        if (verificationCode) {
            res.json({ verificationCode });
        } else {
            res.status(404).json({ message: 'Verification code not found or expired' });
        }
    } catch (error) {
        console.error('Error in getVerificationCode:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const userIdAndJwtForPhoneNumber = async (req: Request, res: Response) => {
    try {
        if (config.nodeEnv === 'production') {
            res.status(403).json({ message: 'Not available in production' });
        }

        const { phoneNumber } = req.body;
        const userId = await authService.getUserUuidFromPhoneNumber(phoneNumber);
        if (!userId) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        const jwt = await authService.createJwt(userId, []);
        res.json({ userId, jwt });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};