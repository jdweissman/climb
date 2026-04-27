import { Router } from 'express';
import { db } from '../lib/db.js';
import { AuthenticatedRequest } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/outreach/stats - Get outreach analytics
router.get('/stats', async (req: AuthenticatedRequest, res) => {
  try {
    // TODO: Aggregate outreach events
    const stats = {
      sent: 0,
      opened: 0,
      replied: 0,
      bounced: 0,
      meetingsBooked: 0,
      period: 'last_30_days'
    };
    
    res.json({ stats });
  } catch (error) {
    res.status(500).json({ error: { code: 'QUERY_ERROR', message: 'Failed to fetch stats' } });
  }
});

// GET /api/outreach/events - List outreach events
router.get('/events', async (req: AuthenticatedRequest, res) => {
  try {
    const { campaignId, prospectId, type } = req.query;
    
    let query = 'SELECT * FROM outreach_events WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;
    
    if (campaignId) {
      query += ` AND campaign_id = $${paramCount}`;
      params.push(campaignId);
      paramCount++;
    }
    
    if (prospectId) {
      query += ` AND prospect_id = $${paramCount}`;
      params.push(prospectId);
      paramCount++;
    }
    
    if (type) {
      query += ` AND type = $${paramCount}`;
      params.push(type);
      paramCount++;
    }
    
    query += ' ORDER BY timestamp DESC LIMIT 100';
    
    const result = await db.query(query, params);
    res.json({ events: result.rows });
  } catch (error) {
    res.status(500).json({ error: { code: 'QUERY_ERROR', message: 'Failed to fetch events' } });
  }
});

// POST /api/outreach/events - Log outreach event (used by email service)
router.post('/events', async (req: AuthenticatedRequest, res) => {
  try {
    const { campaignId, prospectId, type, metadata } = req.body;
    const id = uuidv4();
    
    const result = await db.query(
      `INSERT INTO outreach_events (id, campaign_id, prospect_id, type, timestamp, metadata)
       VALUES ($1, $2, $3, $4, NOW(), $5)
       RETURNING *`,
      [id, campaignId, prospectId, type, metadata]
    );
    
    res.status(201).json({ event: result.rows[0] });
  } catch (error) {
    console.error('Log event error:', error);
    res.status(500).json({ error: { code: 'LOG_ERROR', message: 'Failed to log event' } });
  }
});

// POST /api/outreach/test - Send test email
router.post('/test', async (req: AuthenticatedRequest, res) => {
  try {
    const { template, prospectEmail, user_email } = req.body;
    
    // TODO: Integrate with email provider (SendGrid, Resend, SMTP)
    // For now, just validate the template
    
    if (!template || !template.subject || !template.body) {
      return res.status(400).json({ 
        error: { code: 'INVALID_TEMPLATE', message: 'Template with subject and body required' } 
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Test email would be sent (email provider not configured)',
      template
    });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ error: { code: 'SEND_ERROR', message: 'Failed to send test email' } });
  }
});

export default router;
