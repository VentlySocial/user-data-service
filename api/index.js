const config = require('config');
const express = require('express');
const bodyParser = require('body-parser');
const sequelize = require('./db');

// Initialize Express app
const app = express();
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
