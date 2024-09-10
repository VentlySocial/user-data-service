import { Express } from 'express';
import { getBlocks, createBlock, removeBlock } from '../controllers/blocksController';
import authenticate from '../middlewares/auth';

export default function (app: Express) {
    app.get('/me/blocks', authenticate, getBlocks);
    app.post('/me/blocks/:uuid', authenticate, createBlock);
    app.delete('/me/blocks/:uuid', authenticate, removeBlock);
}
