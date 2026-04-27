import { Router } from 'express';
import { db } from '../lib/db.js';
import { AuthenticatedRequest } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/prospects - List all prospects for tenant
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM prospects ORDER BY created_at DESC'
    );
    res.json({ prospects: result.rows });
  } catch (error) {
    res.status(500).json({ error: { code: 'QUERY_ERROR', message: 'Failed to fetch prospects' } });
  }
});

// GET /api/prospects/:id - Get single prospect
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT * FROM prospects WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Prospect not found' } });
    }
    
    res.json({ prospect: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: { code: 'QUERY_ERROR', message: 'Failed to fetch prospect' } });
  }
});

// POST /api/prospects - Create prospect
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const { name, email, company, title, linkedinUrl, tags } = req.body;
    const id = uuidv4();
    
    const result = await db.query(
      `INSERT INTO prospects (id, tenant_id, name, email, company, title, linkedin_url, tags, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
       RETURNING *`,
      [id, req.tenantId, name, email, company, title, linkedinUrl, tags]
    );
    
    res.status(201).json({ prospect: result.rows[0] });
  } catch (error) {
    console.error('Create prospect error:', error);
    res.status(500).json({ error: { code: 'CREATE_ERROR', message: 'Failed to create prospect' } });
  }
});

// POST /api/prospects/import - Bulk import from CSV
router.post('/import', async (req: AuthenticatedRequest, res) => {
  try {
    const { prospects } = req.body; // Array of {name, email, company, title}
    
    if (!Array.isArray(prospects) || prospects.length === 0) {
      return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Prospects array required' } });
    }
    
    const inserted = [];
    for (const p of prospects) {
      const id = uuidv4();
      const result = await db.query(
        `INSERT INTO prospects (id, tenant_id, name, email, company, title, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
         RETURNING *`,
        [id, req.tenantId, p.name, p.email, p.company, p.title]
      );
      inserted.push(result.rows[0]);
    }
    
    res.json({ imported: inserted.length, prospects: inserted });
  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({ error: { code: 'IMPORT_ERROR', message: 'Failed to import prospects' } });
  }
});

// PUT /api/prospects/:id - Update prospect
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { name, email, company, title, linkedinUrl, tags } = req.body;
    
    const result = await db.query(
      `UPDATE prospects 
       SET name = $1, email = $2, company = $3, title = $4, linkedin_url = $5, tags = $6, updated_at = NOW()
       WHERE id = $7 AND tenant_id = $8
       RETURNING *`,
      [name, email, company, title, linkedinUrl, tags, id, req.tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Prospect not found' } });
    }
    
    res.json({ prospect: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: { code: 'UPDATE_ERROR', message: 'Failed to update prospect' } });
  }
});

// DELETE /api/prospects/:id - Delete prospect
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'DELETE FROM prospects WHERE id = $1 AND tenant_id = $2 RETURNING id',
      [id, req.tenantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Prospect not found' } });
    }
    
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: { code: 'DELETE_ERROR', message: 'Failed to delete prospect' } });
  }
});

export default router;
