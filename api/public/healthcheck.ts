import { Express } from 'express';

module.exports = function (app: Express) {

    app.post('/health', (req, res) => {
        res.status(200);
    });

};