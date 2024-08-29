const express = require('express');

const authenticate = (req, res, next) => {
    // Mock authentication middleware
    const token = req.headers.authorization;
    if (token && token.startsWith('Bearer ')) {
        req.user = { id: 'mockUserId' };
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

module.export = authenticate;