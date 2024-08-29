const express = require('express');
const router = express.Router();

app.post('/healthcheck', (req, res) => {
    res.status(200);
});

module.exports = router;