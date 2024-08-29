import express , { Express } from 'express';
import bodyParser from 'body-parser';
import sequelize from './db';

// Initialize Express app
const app: Express = express();
app.use(bodyParser.json());

// Synchronize models with database
sequelize.sync();

const usersRoute = require('./public/users');
app.use(usersRoute);

const blocksRoute = require('./public/blocks');
app.use(blocksRoute);

const followersRoute = require('./public/followers');
app.use(followersRoute);

const healthcheckRoute = require('./public/healthcheck');
app.use(healthcheckRoute);

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
