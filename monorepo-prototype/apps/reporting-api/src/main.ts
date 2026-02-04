import express from 'express';
import cors from 'cors';
import { reportsRouter } from './routes/reports';

const app = express();
const PORT = process.env.PORT || 4004;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'reporting-api' });
});

// API routes
app.use('/v1/reports', reportsRouter);

app.listen(PORT, () => {
  console.log(`Reporting API running at http://localhost:${PORT}`);
});
