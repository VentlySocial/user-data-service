
import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user: { id: string };
}

const authenticate = (  req: AuthenticatedRequest,
    res: Response,
    next: NextFunction) => {
    // Mock authentication middleware
    const token = req.headers.authorization;
    if (token && token.startsWith('Bearer ')) {
        req.user = { id: 'mockUserId' };
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

export default authenticate;