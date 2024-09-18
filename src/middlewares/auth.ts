import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import config from '../config/config';
import usersService from '../services/usersService';


export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string
  is_system?: boolean
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      throw new Error();
    }

    const decoded = await jwt.verify(token, config.jwtSecretKey);

    if (!decoded || !decoded.sub) {
      throw new Error();
    }

    const userId = typeof decoded.sub === 'string' ? decoded.sub : decoded.sub();

    if (userId == "system") {
      req.is_system = true;
    } else {
      req.is_system = false;


      const user = await usersService.getUser(userId);

      if (!user) {
        throw new Error();
      }

      req.user = user;
      req.token = token;
    }
    next();
  } catch (error) {
    res.status(401).json({ message: 'Please authenticate' });
  }
};

export default authenticate;