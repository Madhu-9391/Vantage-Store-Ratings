require('dotenv').config();
const mysql = require('mysql2/promise');

async function createDatabase() {
  const dbName = process.env.DB_NAME || 'store_ratings';

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    // no `database` here — we connect without selecting one, since it may not exist yet
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`✔ Database "${dbName}" is ready.`);
  } catch (err) {
    console.error('✗ Could not create database:', err.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

createDatabase();
