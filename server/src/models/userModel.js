const { pool } = require('../config/db');

const findByEmail = async (email) => {
  const result = await pool.query(
    'SELECT *, (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0];
};

const findById = async (id) => {
  const result = await pool.query(
    'SELECT id, name, email, role, token_version FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0];
};

const createWithProfile = async (name, email, passwordHash) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role',
      [name, email, passwordHash]
    );
    const user = userResult.rows[0];

    await client.query(
      'INSERT INTO profiles (user_id, name, relation, is_self) VALUES ($1, $2, $3, TRUE)',
      [user.id, name, 'self']
    );

    await client.query('COMMIT');
    return user;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const createDoctor = async ({
  name,
  email,
  passwordHash,
  specialty,
  bmdcNumber,
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'doctor') RETURNING id, name, email, role",
      [name, email, passwordHash]
    );
    const user = userResult.rows[0];

    await client.query(
      'INSERT INTO doctors (user_id, specialty, bmdc_number) VALUES ($1, $2, $3)',
      [user.id, specialty, bmdcNumber]
    );

    await client.query('COMMIT');
    return user;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const updateName = async (id, name) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      'UPDATE users SET name = $2 WHERE id = $1 RETURNING id, name, email, role',
      [id, name]
    );

    await client.query(
      'UPDATE profiles SET name = $2 WHERE user_id = $1 AND is_self = TRUE',
      [id, name]
    );

    await client.query('COMMIT');
    return userResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const setPassword = async (id, passwordHash) => {
  const result = await pool.query(
    `UPDATE users
     SET password_hash = $2,
         token_version = token_version + 1,
         failed_attempts = 0,
         locked_until = NULL
     WHERE id = $1
     RETURNING id, name, email, role, token_version`,
    [id, passwordHash]
  );
  return result.rows[0];
};

const bumpVersion = async (id) => {
  await pool.query(
    'UPDATE users SET token_version = token_version + 1 WHERE id = $1',
    [id]
  );
};

const recordFailure = async (id, maxFailures) => {
  await pool.query(
    `UPDATE users
     SET failed_attempts = CASE WHEN failed_attempts + 1 >= $2 THEN 0 ELSE failed_attempts + 1 END,
         locked_until = CASE WHEN failed_attempts + 1 >= $2 THEN NOW() + INTERVAL '15 minutes' ELSE locked_until END
     WHERE id = $1`,
    [id, maxFailures]
  );
};

const clearFailures = async (id) => {
  await pool.query(
    'UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = $1',
    [id]
  );
};

module.exports = {
  findByEmail,
  findById,
  createWithProfile,
  createDoctor,
  updateName,
  setPassword,
  bumpVersion,
  recordFailure,
  clearFailures,
};