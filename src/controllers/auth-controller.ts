import { Request, Response } from 'express';
import { AuthService } from '../services/auth';

const authService = new AuthService();

export async function handleSignUp(req: Request, res: Response) {
    try {
        const { phoneNumber, password } = req.body;
        const user = await authService.signUp(phoneNumber, password);
        res.status(201).json({ message: 'User created successfully', user });
    } catch (error) {
        res.status(400).json({ message: 'Error creating user', error });
    }
}

export async function handleConfirmSignUp(req: Request, res: Response) {
    try {
        const { phoneNumber, confirmationCode } = req.body;
        await authService.confirmSignUp(phoneNumber, confirmationCode);
        res.status(200).json({ message: 'User confirmed successfully' });
    } catch (error) {
        res.status(400).json({ message: 'Error confirming user', error });
    }
}

export async function handleSignIn(req: Request, res: Response) {
    try {
        const { phoneNumber, password } = req.body;
        const { user, tokens } = await authService.signIn(phoneNumber, password);
        res.status(200).json({ message: 'User signed in successfully', user, tokens });
    } catch (error) {
        res.status(401).json({ message: 'Error signing in', error });
    }
}