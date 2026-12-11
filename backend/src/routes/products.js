'use strict';

const express = require('express');
const { getDatabase } = require('../db');

const router = express.Router();

function serializeProduct(row) {
  let highlights = [];
  try {
    const parsed = JSON.parse(row.highlights);
    if (Array.isArray(parsed)) highlights = parsed;
  } catch (err) {
    highlights = String(row.highlights || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return {
    id: row.id,
    name: row.name,
    code: row.code,
    category: row.category,
    summary: row.summary,
    description: row.description,
    highlights,
    target_users: row.target_users,
    icon_type: row.icon_type,
    created_at: row.created_at,
  };
}

router.get('/', (req, res, next) => {
  try {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM products ORDER BY id ASC').all();
    const data = rows.map(serializeProduct);

    res.json({
      code: 0,
      message: 'success',
      data,
      total: data.length,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ code: 400, message: '无效的产品 ID', data: null });
    }

    const db = getDatabase();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!row) {
      return res.status(404).json({ code: 404, message: '产品不存在', data: null });
    }

    res.json({ code: 0, message: 'success', data: serializeProduct(row) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
