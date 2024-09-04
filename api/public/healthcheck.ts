import { Express } from 'express';

module.exports = function (app: Express) {

    app.get('/health', (req, res) => {
        res.status(200);
    });

};