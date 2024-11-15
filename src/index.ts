import './instrument'
import express from 'express';
import config from './config/config';
import bodyParser from 'body-parser';
import usersRoutes from './routes/usersRoutes';
import blocksRoutes from './routes/blocksRoutes';
import followersRoutes from './routes/followersRoutes';
import healthcheckRoutes from './routes/healthcheckRoutes';
import authRoutes from './routes/authRoutes';
import internalUsersRoutes from './routes/internal/usersRoute';
import organizationRoutes from './routes/organizationRoutes';
import internalOrganizationsRoutes from './routes/internal/organizationsRoutes';

import * as Sentry from "@sentry/node";

const app = express();

app.use(bodyParser.json());

// Public routes
usersRoutes(app);
blocksRoutes(app);
followersRoutes(app);
healthcheckRoutes(app);
authRoutes(app);
organizationRoutes(app);
internalOrganizationsRoutes(app);
internalUsersRoutes(app);

Sentry.setupExpressErrorHandler(app);



// Start the server
app.listen(config.port, async () => {
  console.log(`Server is running on port ${config.port}`);
});

export default app