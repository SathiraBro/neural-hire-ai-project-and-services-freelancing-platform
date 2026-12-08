/**
 * Database Setup Script:
 * Reads database/01_schema.sql and database/02_seed.sql, handles DELIMITER blocks,
 * and initializes the MySQL database cleanly from Node.js.
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

function splitSqlStatements(sqlText) {
  const lines = sqlText.replace(/\r\n/g, '\n').split('\n');
  const statements = [];
  let delimiter = ';';
  let buffer = '';

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.toUpperCase().startsWith('DELIMITER ')) {
      if (buffer.trim()) {
        statements.push(buffer.trim());
        buffer = '';
      }
      delimiter = trimmed.slice('DELIMITER '.length).trim();
      continue;
    }

    // Skip single-line comments when buffer is empty
    if (!buffer.trim() && (trimmed.startsWith('--') || trimmed === '')) {
      continue;
    }

    buffer += rawLine + '\n';

    if (trimmed.endsWith(delimiter)) {
      const idx = buffer.lastIndexOf(delimiter);
      const stmt = buffer.slice(0, idx).trim();
      if (stmt) statements.push(stmt);
      buffer = '';
    }
  }

  if (buffer.trim()) {
    statements.push(buffer.trim());
  }
  return statements;
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: false
  });

  try {
    const schemaPath = path.resolve(__dirname, '../../../database/01_schema.sql');
    const seedPath = path.resolve(__dirname, '../../../database/02_seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log('Executing schema DDL (tables, UDFs, triggers, views, procedures)...');
    for (const stmt of splitSqlStatements(schemaSql)) {
      await conn.query(stmt);
    }

    console.log('Executing seed DML (>= 10 sample records per table)...');
    for (const stmt of splitSqlStatements(seedSql)) {
      await conn.query(stmt);
    }

    console.log('Database ai_freelance_platform initialized and seeded successfully!');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
