'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const productsRouter = require('./routes/products');
const { getDatabase, DB_PATH, REPO_ROOT } = require('./db');

const PORT = Number(process.env.PORT || 4000);
const FRONTEND_DIST = path.join(REPO_ROOT, 'frontend', 'dist');

function buildCorsOptions() {
  const raw = (process.env.CORS_ORIGIN || '').trim();
  if (!raw || raw === '*') {
    return { origin: true, credentials: false };
  }
  const allowList = raw.split(',').map((item) => item.trim()).filter(Boolean);
  return {
    origin(origin, callback) {
      if (!origin || allowList.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: false,
  };
}

const app = express();
app.disable('x-powered-by');
app.use(cors(buildCorsOptions()));
app.use(express.json({ limit: '128kb' }));

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
});

app.get('/api/health', (req, res) => {
  try {
    const db = getDatabase();
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM products').get();
    res.json({
      status: 'ok',
      database: 'connected',
      products: count,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

app.use('/api/products', productsRouter);

const hasFrontendBuild = fs.existsSync(path.join(FRONTEND_DIST, 'index.html'));
if (hasFrontendBuild) {
  app.use(express.static(FRONTEND_DIST));
  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({ code: 404, message: `接口不存在: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error('[error]', err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);
  res.status(500).json({ code: 500, message: '服务器内部错误，请稍后重试' });
});

if (require.main === module) {
  try {
    const db = getDatabase();
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM products').get();
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
      console.log(`Database: ${DB_PATH} (${count} records)`);
      if (hasFrontendBuild) {
        console.log(`Static assets: ${FRONTEND_DIST}`);
      }
    });
  } catch (err) {
    console.error('[fatal] 启动失败:', err.message);
    process.exit(1);
  }
}

module.exports = app;
