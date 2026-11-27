import pool from '../db.js';
export async function audit(actorId, action, entityType, entityId = null, metadata = {}) {
  await pool.query('INSERT INTO activity_logs(actor_id,action,entity_type,entity_id,metadata) VALUES($1,$2,$3,$4,$5)', [actorId, action, entityType, entityId, JSON.stringify(metadata)]);
}
export async function notify(userId, title, message) {
  await pool.query('INSERT INTO notifications(user_id,title,message) VALUES($1,$2,$3)', [userId,title,message]);
}
