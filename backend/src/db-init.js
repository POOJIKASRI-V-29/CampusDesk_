import 'dotenv/config';
import fs from 'node:fs';
import pool from './db.js';
try { await pool.query(fs.readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8')); console.log('Database schema initialized.'); }
catch (e) { console.error(e); process.exitCode = 1; }
finally { await pool.end(); }
