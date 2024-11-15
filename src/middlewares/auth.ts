import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import config from '../config/config';
import usersService from '../services/usersService';


export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string
  roles?: number[]
  is_system?: boolean
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      throw new Error();
    }

    if (config.nodeEnv === "local" || config.nodeEnv === "development") {
      if (token === "test") {
        req.user = new User({
          id: 0,
          uuid: "test",
          firstName: "Test",
          lastName: "User",
          profilePhotoId: "defaultPhotoId",
          profilePhotoBlurhash: "defaultBlurhash",
          phoneNumber: "000-000-0000",
          isConfirmed: false,
          isActive: false
        });
        req.token = token;
        req.is_system = false;
        return next();
      }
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

      if (typeof decoded === 'object' && 'roles' in decoded) {
        req.roles = decoded.roles as number[];
      } else {
        req.roles = [];
      }
      req.user = user;
      req.token = token;
    }
    next();
  } catch (error) {
    res.status(401).json({ message: 'Please authenticate' });
  }
};

export const optionalAuthenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {

    
    
    const token = req.header('Authorization')?.replace('Bearer ', '');
  

    console.log(token);
      if (!token) {
        return next();
      }
      console.log(config.jwtSecretKey);
      const decoded = await jwt.verify(token, config.jwtSecretKey);

      console.log(decoded);
      if (!decoded ||!decoded.sub) { 
        return next();
      }

      const userId = typeof decoded.sub === 'string' ? decoded.sub : decoded.sub();
      const user = await usersService.getUser(userId);
  
      if (!user) {
        return next();
      }
  
      if (typeof decoded === 'object' && 'roles' in decoded) {
        req.roles = decoded.roles as number[];
      } else {
        req.roles = [];
      }
      req.user = user;
      req.token = token;
      next();
    } catch (error) {
      console.log(error);
      return next();
    }
};


export default authenticate;