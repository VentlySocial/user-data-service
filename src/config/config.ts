import dotenv from 'dotenv';

dotenv.config();

export default {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3000,
  awsRegion: process.env.AWS_REGION || 'us-west-2',
  cognitoUserPoolId: process.env.COGNITO_USER_POOL_ID || '',
  cognitoClientId: process.env.COGNITO_CLIENT_ID || '',
  jwtSecretKey: JSON.parse(process.env.jwt_secret_key || '{"SecretKey": "DEV"}}')['SecretKey']
  // Add any other configuration variables you need
};