import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';

export const internalAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.is_system) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    next();
};

export default internalAuth;
