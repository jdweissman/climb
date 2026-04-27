import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { tenantContextMiddleware } from './middleware/tenantContext.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// All API routes require tenant context
app.use('/api', tenantContextMiddleware);

// Routes
import prospectsRouter from './routes/prospects.js';
import campaignsRouter from './routes/campaigns.js';
import outreachRouter from './routes/outreach.js';

app.use('/api/prospects', prospectsRouter);
app.use('/api/campaigns', campaignsRouter);
app.use('/api/outreach', outreachRouter);

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
    }
  });
});

app.listen(PORT, () => {
  console.log(`🧗 Climb backend running on http://localhost:${PORT}`);
});

export default app;
