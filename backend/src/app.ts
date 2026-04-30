import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { tenantContextMiddleware } from './middleware/tenantContext.js';
import { requireAuth } from './middleware/auth'; // <--- NEW

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Apply API‑key auth to every backend route
app.use('/api', requireAuth); // <--- NEW

// Routes
import prospectsRouter from './routes/prospects.js';
import campaignsRouter from './routes/campaigns.js';
import outreachRouter from './routes/outreach.js';

app.use('/api/prospects', prospectsRouter);
app.use('/api/campaigns', campaignsRouter);
app.use('/api/outreach', outreachRouter);

// Debug endpoint – dumps the parsed API‑key → tenant map (requires a valid key)
app.get('/api/debug/keys', (req, res) => {
  // Re‑use the helper from auth.ts
  const { debugKeys } = require('./middleware/auth');
  debugKeys(req, res, () => {}); // triggers res.json with the map
});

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