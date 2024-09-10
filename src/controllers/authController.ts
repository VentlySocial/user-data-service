import { CognitoIdentityProviderClient, SignUpCommand, InitiateAuthCommand, ConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { User } from '../models/user';

export class AuthService {
    private cognitoClient: CognitoIdentityProviderClient;

    constructor() {
        this.cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
    }

    async beginLogin(phoneNumber: string) {
        const initiateAuthCommand = new InitiateAuthCommand({
            AuthFlow: 'CUSTOM_AUTH',
            ClientId: process.env.COGNITO_CLIENT_ID,
            AuthParameters: {
                USERNAME: phoneNumber
            }
        });

        try {
            // Try to initiate auth to check if the user exists
            await this.cognitoClient.send(initiateAuthCommand);
            // If the user exists, proceed with sign in
            return await this.signIn(phoneNumber, Math.random().toString(36).slice(-16));
        } catch (error) {
            const err = error as any;
            if (err.name === 'UserNotFoundException') {
                // If the user does not exist, create the user
                const signUpCommand = new SignUpCommand({
                    ClientId: process.env.COGNITO_CLIENT_ID,
                    Username: phoneNumber,
                    Password: Math.random().toString(36).slice(-16),
                    UserAttributes: [
                        { Name: 'phone_number', Value: phoneNumber }
                    ]
                });

                const response = await this.cognitoClient.send(signUpCommand);
                
                // Create a new user in the database
                const user = await User.create({ phoneNumber, cognitoUserId: response.UserSub, isConfirmed: false });
            } else {
                // If there is another error, rethrow it
                throw error;
            }
        }
    }

    async confirmSignUp(phoneNumber: string, confirmationCode: string) {
        const confirmSignUpCommand = new ConfirmSignUpCommand({
            ClientId: process.env.COGNITO_CLIENT_ID,
            Username: phoneNumber,
            ConfirmationCode: confirmationCode
        });

        await this.cognitoClient.send(confirmSignUpCommand);
    }
}