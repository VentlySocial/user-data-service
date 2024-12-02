import { User } from '../models/user';
import SmsVerification from '../models/smsVerification';
import { Op } from 'sequelize';
import config from '../config/config';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { noticationsService } from './notifcationsService';
import userRolesService from './userRolesService';
import { UserRole } from '../models/userRoles';

class AuthService {
    private normalizePhoneNumber(phoneNumber: string): string {
        // Implement the normalization logic here
        let normalizedNumber = phoneNumber.replace(/\D/g, ''); // Remove non-digit characters
        if (normalizedNumber.length === 10) {
            normalizedNumber = `+1${normalizedNumber}`; // Add country code for US numbers
        } else if (normalizedNumber.length === 11 && normalizedNumber.startsWith('1')) {
            normalizedNumber = `+${normalizedNumber}`; // Add '+' for US numbers with country code
        } else if (!normalizedNumber.startsWith('+')) {
            normalizedNumber = `+${normalizedNumber}`; // Add '+' for international numbers
        }
        return normalizedNumber;
    }

    async generateSmsCode(): Promise<string> {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    async createSmsVerification(userId: number): Promise<SmsVerification> {
        const secretCode = await this.generateSmsCode();
        const expirationDate = new Date(Date.now() + 10 * 60 * 1000);

        return SmsVerification.create({
            userId,
            secretCode,
            expirationDate,
            isFulfilled: false,
        });
    }

    async beginAuthenticate(phoneNumber: string) {
        const normalizedPhoneNumber = this.normalizePhoneNumber(phoneNumber);

        let user = await User.findOne({ where: { phoneNumber: normalizedPhoneNumber } });

        if (!user) {
            user = await User.create({
                phoneNumber: normalizedPhoneNumber,
                isConfirmed: false,
                isActive: true,
                uuid: uuidv4().toString(),
                firstName: "",
                lastName: "",
                bio: "",
                profilePhotoId: null,
                profilePhotoBlurhash: null
            });
            await noticationsService.updateSmsConsent(user.uuid, true);
        }

        const smsVerification = await this.createSmsVerification(user.id);


        await noticationsService.sendVerificationCode(normalizedPhoneNumber, smsVerification.secretCode);

        return {
            userId: user.uuid,
            message: 'SMS verification code sent'
        };
    }

    async getVerificationCode(userId: number): Promise<string | null> {
        const smsVerification = await SmsVerification.findOne({
            where: {
                userId: userId,
                isFulfilled: false,
                expirationDate: {
                    [Op.gt]: new Date() // Check if not expired
                }
            },
            order: [['createdAt', 'DESC']]
        });

        if (!smsVerification) {
            return null;
        }

        return smsVerification.secretCode;
    }

    async confirmAuthenticate(phoneNumber: string, confirmationCode: string) {


        var user = await User.findOne({ where: { phoneNumber: this.normalizePhoneNumber(phoneNumber) } });
        if (!user) {
            throw new Error('User not found');
        }
        const userId = user.id;

        const smsVerification = await SmsVerification.findOne({
            where: {
                userId: userId,
                secretCode: confirmationCode,
                isFulfilled: false,
                expirationDate: {
                    [Op.gt]: new Date() // Check if not expired
                }
            }
        });

        if (!smsVerification) {
            throw new Error('Invalid or expired verification code');
        }

        smsVerification.isFulfilled = true;
        await smsVerification.save();

        if (!user.isConfirmed) {
            user.isConfirmed = true;
            await user.save();
        }

        const roles = await userRolesService.getUserRoles(user.id);

        const jwt = await this.createJwt(user.uuid, roles);

        console.log(jwt);

        return jwt;
    }

    async createJwt(uuid: string, roles: UserRole[]): Promise<string> {
        const secretKey = config.jwtSecretKey;

        const token = jwt.sign({ "id": uuid, "roles": roles.map(role => role.toString()) }, secretKey, { algorithm: 'HS256', issuer: "ventlyapp.com", subject: uuid });
        return token;
    }

    async getUserUuidFromPhoneNumber(phoneNumber: string): Promise<string> {
        const normalizedPhoneNumber = this.normalizePhoneNumber(phoneNumber);
        const user = await User.findOne({ where: { phoneNumber: normalizedPhoneNumber } });
        return user!.uuid;
    }
}

export default new AuthService();