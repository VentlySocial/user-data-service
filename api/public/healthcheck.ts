import express from 'express';
const router = express.Router();

router.post('/healthcheck', (req, res) => {
    res.status(200);
});

module.exports = router;