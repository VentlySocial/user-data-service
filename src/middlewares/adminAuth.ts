import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';

export const adminAuthenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.roles || !req.roles.includes(1)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};

export default adminAuthenticate;