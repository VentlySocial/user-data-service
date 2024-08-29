const express = require('express');
const authenticate = require('../utils/authentication')
const router = express.Router();

app.post('/users', (req, res) => {
    const user = req.body;
    users.push(user);
    res.status(201).json({ message: 'User created successfully' });
});

app.put('/me', authenticate, (req, res) => {
    const updatedData = req.body;
    const userId = req.user.id;
    users = users.map(user => user.id === userId ? { ...user, ...updatedData } : user);
    res.status(200).json({ message: 'User profile updated successfully' });
});

app.delete('/me', authenticate, (req, res) => {
    const userId = req.user.id;
    users = users.map(user => user.id === userId ? { ...user, isActive: false } : user);
    res.status(200).json({ message: 'User account deactivated' });
});


app.get('/users/:userId', authenticate, (req, res) => {
    const { userId } = req.params;
    const user = users.find(u => u.id === userId);
    if (user) {
        res.status(200).json(user);
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

module.exports = router;