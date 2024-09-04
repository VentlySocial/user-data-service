import { Express } from 'express';

module.exports = function (app: Express) {

    app.post('/healthcheck', (req, res) => {
        res.status(200);
    });

};