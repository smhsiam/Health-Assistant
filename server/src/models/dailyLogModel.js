const { pool } = require('../config/db');

const columns =
  "id, profile_id, to_char(log_date, 'YYYY-MM-DD') AS log_date, systolic, diastolic, pulse, sugar, sugar_context, weight_kg, temperature_c, note, created_at";

  const create = async ({
  userId,
  profileId,
  logDate,
  systolic,
  diastolic,
  pulse,
  sugar,
  sugarContext,
  weightKg,
  temperatureC,
  note,
}) => {
  const result = await pool.query(
    `INSERT INTO daily_logs
       (user_id, profile_id, log_date, systolic, diastolic, pulse, sugar, sugar_context, weight_kg, temperature_c, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${columns}`,
    [
      userId,
      profileId,
      logDate,
      systolic,
      diastolic,
      pulse,
      sugar,
      sugarContext,
      weightKg,
      temperatureC,
      note,
    ]
  );
  return result.rows[0];
};

const listByProfile = async (userId, profileId, limit) => {
  const result = await pool.query(
    `SELECT ${columns} FROM daily_logs
     WHERE user_id = $1 AND profile_id = $2
     ORDER BY log_date DESC, id DESC
     LIMIT $3`,
    [userId, profileId, limit]
  );
  return result.rows;
};

const removeOwned = async (id, userId) => {
  const result = await pool.query(
    'DELETE FROM daily_logs WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  return result.rowCount > 0;
};

module.exports = { create, listByProfile, removeOwned };