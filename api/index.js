const express = require('express');
const bodyParser = require('body-parser');
const { User, Business, UserBusinesses } = require('./models');
const sequelize = require('./db');

// Initialize Express app
const app = express();
app.use(bodyParser.json());

// Synchronize models with database
sequelize.sync();

// Routes for Users
app.get('/users', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

app.post('/users', async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json(user);
});

app.get('/users/:userId', async (req, res) => {
  const user = await User.findByPk(req.params.userId);
  if (user) {
    res.json(user);
  } else {
    res.status(404).send('User not found');
  }
});

// Routes for Businesses
app.get('/businesses', async (req, res) => {
  const businesses = await Business.findAll();
  res.json(businesses);
});

app.post('/businesses', async (req, res) => {
  const business = await Business.create(req.body);
  res.status(201).json(business);
});

app.get('/businesses/:businessId', async (req, res) => {
  const business = await Business.findByPk(req.params.businessId);
  if (business) {
    res.json(business);
  } else {
    res.status(404).send('Business not found');
  }
});

// Routes for User-Business Associations
app.get('/user-businesses', async (req, res) => {
  const userBusinesses = await UserBusinesses.findAll();
  res.json(userBusinesses);
});

app.post('/user-businesses', async (req, res) => {
  const userBusiness = await UserBusinesses.create(req.body);
  res.status(201).json(userBusiness);
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
