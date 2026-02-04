import express from 'express';
import cors from 'cors';
import { assignmentsRouter } from './routes/assignments';
import { submissionsRouter } from './routes/submissions';

const app = express();
const PORT = process.env.PORT || 4003;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'delivery-api' });
});

// API routes
app.use('/v1/assignments', assignmentsRouter);
app.use('/v1/submissions', submissionsRouter);

app.listen(PORT, () => {
  console.log(`Delivery API running at http://localhost:${PORT}`);
});
