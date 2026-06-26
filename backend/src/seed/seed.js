require('dotenv').config();
const { sequelize, User, Store, Rating } = require('../models');

const DEMO_PASSWORD = 'Demo@1234';

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    console.log('Seeding demo data...');

    // --- Admin (idempotent: reuse if exists) ---
    const [admin] = await User.findOrCreate({
      where: { email: process.env.ADMIN_EMAIL || 'admin@storeratings.com' },
      defaults: {
        name: process.env.ADMIN_NAME || 'System Administrator Account',
        password: process.env.ADMIN_PASSWORD || 'Admin@1234',
        address: process.env.ADMIN_ADDRESS || 'Head Office, Platform Administration Wing',
        role: 'ADMIN',
      },
    });

    // --- Store Owners ---
    const ownerDefs = [
      { name: 'Margaret Alice Whitfield Harrison', email: 'owner.harborlane@example.com', address: '12 Harbor Lane, Bristol, UK' },
      { name: 'Theodore Vincent Castellano Moreau', email: 'owner.northpeak@example.com', address: '88 North Peak Road, Denver, USA' },
      { name: 'Priyanka Lakshmi Venkataraman Rao', email: 'owner.spicegarden@example.com', address: '5 Spice Garden Street, Chennai, India' },
      { name: 'Johannes Friedrich Albrecht Lindemann', email: 'owner.altstadt@example.com', address: '21 Altstadt Platz, Munich, Germany' },
    ];

    const owners = [];
    for (const def of ownerDefs) {
      const [owner] = await User.findOrCreate({
        where: { email: def.email },
        defaults: { ...def, password: DEMO_PASSWORD, role: 'STORE_OWNER' },
      });
      owners.push(owner);
    }

    // --- Normal Users ---
    const normalDefs = [
      { name: 'Alexandra Beatrice Montgomery Fields', email: 'alex.fields@example.com', address: '4 Willow Court, Leeds, UK' },
      { name: 'Marcus Benjamin Okafor Adeyemi Junior', email: 'marcus.adeyemi@example.com', address: '17 Riverside Drive, Lagos, Nigeria' },
      { name: 'Sophia Isabella Castillo Fernandez Ruiz', email: 'sophia.ruiz@example.com', address: '9 Calle del Sol, Madrid, Spain' },
      { name: 'Liam Alexander Thompson Whitaker Reed', email: 'liam.reed@example.com', address: '63 Maple Grove, Toronto, Canada' },
      { name: 'Natasha Yelena Volkova Petrenko Sokolova', email: 'natasha.sokolova@example.com', address: '31 Birch Avenue, Manchester, UK' },
    ];

    const normals = [];
    for (const def of normalDefs) {
      const [user] = await User.findOrCreate({
        where: { email: def.email },
        defaults: { ...def, password: DEMO_PASSWORD, role: 'NORMAL' },
      });
      normals.push(user);
    }

    // --- Stores (one per owner, plus two unowned) ---
    const storeDefs = [
      { name: 'Harbor Lane Coffee Roasters', email: 'contact@harborlane.example.com', address: '12 Harbor Lane, Bristol, UK', ownerId: owners[0].id },
      { name: 'North Peak Outdoor Supply', email: 'hello@northpeak.example.com', address: '88 North Peak Road, Denver, USA', ownerId: owners[1].id },
      { name: 'Spice Garden Kitchen', email: 'orders@spicegarden.example.com', address: '5 Spice Garden Street, Chennai, India', ownerId: owners[2].id },
      { name: 'Altstadt Buchhandlung', email: 'info@altstadt.example.com', address: '21 Altstadt Platz, Munich, Germany', ownerId: owners[3].id },
      { name: 'Lumen & Page Bookshop', email: 'shop@lumenpage.example.com', address: '3 Lantern Walk, Edinburgh, UK', ownerId: null },
      { name: 'Cedar & Stone Hardware', email: 'support@cedarstone.example.com', address: '47 Timber Yard Road, Austin, USA', ownerId: null },
    ];

    const stores = [];
    for (const def of storeDefs) {
      const [store] = await Store.findOrCreate({ where: { email: def.email }, defaults: def });
      stores.push(store);
    }

    // --- Ratings: have each normal user rate a handful of stores ---
    const ratingMatrix = [
      [stores[0], normals[0], 5], [stores[0], normals[1], 4], [stores[0], normals[2], 5],
      [stores[1], normals[0], 3], [stores[1], normals[3], 4], [stores[1], normals[4], 4],
      [stores[2], normals[1], 5], [stores[2], normals[2], 5], [stores[2], normals[3], 4],
      [stores[3], normals[0], 4], [stores[3], normals[4], 3],
      [stores[4], normals[1], 4], [stores[4], normals[2], 4], [stores[4], normals[3], 5],
      [stores[5], normals[0], 2], [stores[5], normals[4], 3],
    ];

    for (const [store, user, value] of ratingMatrix) {
      await Rating.findOrCreate({
        where: { storeId: store.id, userId: user.id },
        defaults: { storeId: store.id, userId: user.id, value },
      });
    }

    console.log('\n✔ Seed complete.\n');
    console.log('--- Login credentials ---');
    console.log(`Admin:        ${admin.email} / (your ADMIN_PASSWORD env value, default Admin@1234)`);
    console.log(`Store Owner:  ${owners[0].email} / ${DEMO_PASSWORD}`);
    console.log(`Normal User:  ${normals[0].email} / ${DEMO_PASSWORD}`);
    console.log('All seeded demo accounts (owners + normal users) share the password:', DEMO_PASSWORD);

    process.exit(0);
  } catch (err) {
    console.error('✗ Seed failed:', err);
    process.exit(1);
  }
}

seed();
