import services from "../config/services"
import axios from "axios"
import systemAuthToken from "../utils/systemAuthToken"
import { normalizePhoneNumber } from "../utils/phoneNumber"

export enum VentlyNotificationActionType {
    NEW_FOLLOW = 1,
    NEW_RSVP = 2,
    NEW_RSVP_REQUEST = 3,
    RSVP_REQUEST_ACCEPTED = 4,
    RSVP_REQUEST_REJECTED = 5,
    EVENT_UPDATED = 6,
    FOLLOWER_EVENT_CREATED = 8,
    FOLLOWER_RSVP = 9,
    GENERAL_MESSAGE = 10,
    INVITE = 11,
    COHOST_INVITATION = 12,
    COOWNER_INVITATION = 13
}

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

    async sendNotification(userId: string, message: string, actionType: VentlyNotificationActionType, actionEntityId?: string, secondaryActionEntityId?: string) {
        try {
            const notification = {
                userId,
                message,
                actionTypeId: actionType,
                actionEntityId,
                secondaryActionEntityId
            };
            await axios.post(`${services.notifiationsServiceUrl}/internal/notifications`, notification, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    async updateSmsConsent(userId: string, hasConsent: boolean) {
        try {
            await axios.put(`${services.notifiationsServiceUrl}/internal/update-sms-consent`, {
                userId,
                hasConsented: hasConsent
            }, {
                headers: {
                    Authorization: `Bearer ${systemAuthToken}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }
}

export const noticationsService = new NotificationsService();