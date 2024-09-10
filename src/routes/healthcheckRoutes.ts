import { Express } from 'express';

export default function (app: Express) {
    app.get('/healthcheck', (req, res) => {
        res.status(200).json({ status: 'OK' });
    });
}