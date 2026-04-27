import { Router } from 'express';
import { db } from '../lib/db.js';
import { AuthenticatedRequest } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/campaigns - List all campaigns
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM campaigns ORDER BY created_at DESC'
    );
    res.json({ campaigns: result.rows });
  } catch (error) {
    res.status(500).json({ error: { code: 'QUERY_ERROR', message: 'Failed to fetch campaigns' } });
  }
});

// GET /api/campaigns/:id - Get campaign with details
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT * FROM campaigns WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Campaign not found' } });
    }
    
    res.json({ campaign: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: { code: 'QUERY_ERROR', message: 'Failed to fetch campaign' } });
  }
});

// POST /api/campaigns - Create campaign
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const { name, templates, sequence } = req.body;
    const id = uuidv4();
    
    const result = await db.query(
      `INSERT INTO campaigns (id, tenant_id, name, status, templates, sequence, created_at, updated_at)
       VALUES ($1, $2, $3, 'draft', $4, $5, NOW(), NOW())
       RETURNING *`,
      [id, req.tenantId, name, templates, sequence]
    );
    
    res.status(201).json({ campaign: result.rows[0] });
  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({ error: { code: 'CREATE_ERROR', message: 'Failed to create campaign' } });
  }
});

// PUT /api/campaigns/:id - Update campaign
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { name, templates, sequence, status } = req.body;
    
    const result = await db.query(
      `UPDATE campaigns 
       SET name = $1, templates = $2, sequence = $3, status = $4, updated_at = NOW()
       WHERE id = $5 AND tenant_id = $6
       RETURNING *`,
      [name, templates, sequence, status, id, req.tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Campaign not found' } });
    }
    
    res.json({ campaign: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: { code: 'UPDATE_ERROR', message: 'Failed to update campaign' } });
  }
});

// POST /api/campaigns/:id/launch - Launch campaign
router.post('/:id/launch', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    
    // Validate campaign has prospects and templates
    const campaign = await db.query(
      'SELECT * FROM campaigns WHERE id = $1 AND tenant_id = $2',
      [id, req.tenantId]
    );
    
    if (campaign.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Campaign not found' } });
    }
    
    // Update status to active
    const result = await db.query(
      `UPDATE campaigns SET status = 'active', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id]
    );
    
    // TODO: Trigger outreach queue
    // This is where we'd enqueue the first batch of emails
    
    res.json({ 
      campaign: result.rows[0],
      message: 'Campaign launched. Outreach will begin shortly.'
    });
  } catch (error) {
    console.error('Launch campaign error:', error);
    res.status(500).json({ error: { code: 'LAUNCH_ERROR', message: 'Failed to launch campaign' } });
  }
});

// POST /api/campaigns/:id/pause - Pause campaign
router.post('/:id/pause', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      `UPDATE campaigns SET status = 'paused', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Campaign not found' } });
    }
    
    res.json({ campaign: result.rows[0], message: 'Campaign paused' });
  } catch (error) {
    res.status(500).json({ error: { code: 'PAUSE_ERROR', message: 'Failed to pause campaign' } });
  }
});

// DELETE /api/campaigns/:id - Delete campaign
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'DELETE FROM campaigns WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [id, req.tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Campaign not found' } });
    }
    
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: { code: 'DELETE_ERROR', message: 'Failed to delete campaign' } });
  }
});

export default router;
