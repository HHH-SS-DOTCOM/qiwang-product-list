'use strict';

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_DB_PATH = path.join(REPO_ROOT, 'database', 'products.db');
const INIT_SQL_PATH = path.join(REPO_ROOT, 'database', 'init.sql');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(REPO_ROOT, process.env.DB_PATH)
  : DEFAULT_DB_PATH;

let db = null;

function runInitScript(connection) {
  if (!fs.existsSync(INIT_SQL_PATH)) {
    throw new Error(`找不到初始化脚本: ${INIT_SQL_PATH}`);
  }
  const sql = fs.readFileSync(INIT_SQL_PATH, 'utf8');
  connection.exec(sql);
}

function ensureInitialized(connection) {
  const tableExists = connection
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'products'")
    .get();

  if (!tableExists) {
    runInitScript(connection);
    return { seeded: true, reason: 'table-missing' };
  }

  const { count } = connection.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (count === 0) {
    runInitScript(connection);
    return { seeded: true, reason: 'table-empty' };
  }

  return { seeded: false, reason: 'already-ready' };
}

function getDatabase() {
  if (db) return db;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');

  const result = ensureInitialized(db);
  if (result.seeded) {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM products').get();
    console.log(`[db] initialized (${result.reason}) ${DB_PATH}, records: ${count}`);
  }

  return db;
}

function openReadOnlyDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    throw new Error(`数据库文件不存在: ${DB_PATH}`);
  }
  return new Database(DB_PATH, { readonly: true, fileMustExist: true });
}

function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  getDatabase,
  openReadOnlyDatabase,
  closeDatabase,
  DB_PATH,
  INIT_SQL_PATH,
  REPO_ROOT,
};
