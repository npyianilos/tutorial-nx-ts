import express from 'express';
import cors from 'cors';
import { questionsRouter } from './routes/questions';
import { assessmentsRouter } from './routes/assessments';

const app = express();
const PORT = process.env.PORT || 4002;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'create-api' });
});

// API routes
app.use('/v1/questions', questionsRouter);
app.use('/v1/assessments', assessmentsRouter);

app.listen(PORT, () => {
  console.log(`Create API running at http://localhost:${PORT}`);
});
