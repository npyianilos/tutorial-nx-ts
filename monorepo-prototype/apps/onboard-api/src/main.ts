import express from 'express';
import cors from 'cors';
import { schoolsRouter } from './routes/schools';
import { rostersRouter } from './routes/rosters';

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'onboard-api' });
});

// API routes
app.use('/v1/schools', schoolsRouter);
app.use('/v1/rosters', rostersRouter);

app.listen(PORT, () => {
  console.log(`Onboard API running at http://localhost:${PORT}`);
});
