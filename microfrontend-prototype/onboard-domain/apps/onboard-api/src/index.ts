import express from 'express';
import cors from 'cors';
import { schoolsRouter } from './routes/schools';
import { rostersRouter } from './routes/rosters';
import { studentsRouter } from './routes/students';

const app = express();
const PORT = 4001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'onboard-api' });
});

// API routes
app.use('/v1/schools', schoolsRouter);
app.use('/v1/rosters', rostersRouter);
app.use('/v1/students', studentsRouter);

app.listen(PORT, () => {
  console.log(`Onboard API running at http://localhost:${PORT}`);
});
