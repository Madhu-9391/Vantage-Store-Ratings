require('dotenv').config();
const app = require('./app');
const { sequelize, User } = require('./models');

const PORT = process.env.PORT || 5000;

async function ensureDefaultAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@storeratings.com';
  const existing = await User.findOne({ where: { email } });
  if (existing) return;

  await User.create({
    name: process.env.ADMIN_NAME || 'System Administrator Account',
    email,
    password: process.env.ADMIN_PASSWORD || 'Admin@1234',
    address: process.env.ADMIN_ADDRESS || 'Head Office, Platform Administration Wing',
    role: 'ADMIN',
  });

  console.log(`✔ Default admin account created: ${email}`);
}

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✔ Connected to MySQL.');

    // sync({ alter: true }) keeps schema in step with models without needing manual migrations
    // for this challenge-scale project. Safe to re-run.
    await sequelize.sync({ alter: true });
    console.log('✔ Database schema synchronized.');

    await ensureDefaultAdmin();

    app.listen(PORT, () => {
      console.log(`✔ Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('✗ Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
