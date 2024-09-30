import services from "../config/services"
import axios from "axios"
import systemAuthToken from "../utils/systemAuthToken"
import { normalizePhoneNumber } from "../utils/phoneNumber"

export class NotificationsService {
    async sendVerificationCode(phoneNumber: string, code: string) {
        const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
        const response = await axios.post(`${services.notifiationsServiceUrl}/internal/send-verification-code`, {
            phoneNumber: normalizedPhoneNumber,
            code: code
        }, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        return response.data;
    }
}

export const noticationsService = new NotificationsService();