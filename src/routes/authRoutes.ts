import { Express } from 'express';
import { handleSignIn, handleConfirmCode, getVerificationCode, userIdAndJwtForPhoneNumber } from '../controllers/authController';

export default function (app: Express) {
    app.post('/auth/confirm', handleConfirmCode);
    app.post('/auth/signin', handleSignIn);
    app.get('/auth/verification-code/:uuid', getVerificationCode);
    app.post('/auth/uuid', userIdAndJwtForPhoneNumber);
}