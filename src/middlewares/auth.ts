
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import { CognitoJwtVerifier } from 'aws-jwt-verify';

const verifier = CognitoJwtVerifier.create({
  userPoolId: process.env.COGNITO_USER_POOL_ID as string,
  tokenUse: "access",
  clientId: process.env.COGNITO_CLIENT_ID as string,
});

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
    
        const decoded = await verifier.verify(token)
        const user = await User.findOne({ where: { cognito_id: decoded.sub }});
    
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