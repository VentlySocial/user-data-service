
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user';
export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
    
        if (!token) {
          throw new Error();
        }
    
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { _id: string };
        const user = await User.findOne({ where: { id: decoded._id }});
    
        if (!user) {
          throw new Error();
        }
    
        req.user = user;
        req.token = token;
        next();
      } catch (error) {
        res.status(401).json({ message: 'Please authenticate' });
      }
};

export default authenticate;