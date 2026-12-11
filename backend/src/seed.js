'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { getDatabase, openReadOnlyDatabase, closeDatabase, DB_PATH } = require('./db');

const inspectOnly = process.argv.includes('--inspect');

let db = null;
try {
  db = inspectOnly ? openReadOnlyDatabase() : getDatabase();

  const tableExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'products'")
    .get();
  if (!tableExists) {
    console.warn(`数据库文件: ${DB_PATH}`);
    console.warn('未找到 products 表，请先执行 npm run seed 初始化数据库。');
    process.exitCode = 1;
  } else {
    const rows = db
      .prepare('SELECT id, name, code, category, icon_type, created_at FROM products ORDER BY id')
      .all();

    console.log(`数据库文件: ${DB_PATH}`);
    console.log(`模式: ${inspectOnly ? '只读检查' : '初始化/校验'}`);
    console.log(`记录数: ${rows.length}`);

    for (const row of rows) {
      console.log(`#${row.id} ${row.name} [${row.code}] ${row.category} (${row.icon_type})`);
    }

    if (rows.length !== 3) {
      console.warn(`期望 3 条记录，实际 ${rows.length} 条`);
    }
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  if (inspectOnly && db) {
    db.close();
  } else {
    closeDatabase();
  }
}
