import express from 'express';
import bodyParser from 'body-parser';
import usersRoutes from './routes/usersRoutes';
import blocksRoutes from './routes/blocksRoutes';
import followersRoutes from './routes/followersRoutes';
import healthcheckRoutes from './routes/healthcheckRoutes';

const app = express();
app.use(bodyParser.json());

usersRoutes(app);
blocksRoutes(app);
followersRoutes(app);
healthcheckRoutes(app);

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
