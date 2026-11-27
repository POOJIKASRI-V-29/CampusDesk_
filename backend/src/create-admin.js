import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from './db.js';

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  console.error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) before running this command.');
  process.exit(1);
}
try {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const result = await pool.query(
    `INSERT INTO users(name,email,password_hash,role)
     VALUES($1,LOWER($2),$3,'ADMIN')
     ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,password_hash=EXCLUDED.password_hash,role='ADMIN'
     RETURNING id,name,email,role`,
    [ADMIN_NAME, ADMIN_EMAIL, passwordHash]
  );
  console.log('Professor account provisioned:', result.rows[0]);
} catch (error) {
  console.error('Could not provision professor account:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
