const { Op } = require('sequelize');
const { User, Store, Rating, sequelize } = require('../models');

const SORTABLE_FIELDS = ['name', 'email', 'address', 'role', 'createdAt'];

// Admin: create a new user (NORMAL, ADMIN, or STORE_OWNER)
async function createUser(req, res) {
  try {
    const { name, email, password, address, role } = req.body;
    const allowedRoles = ['ADMIN', 'NORMAL', 'STORE_OWNER'];
    const finalRole = allowedRoles.includes(role) ? role : 'NORMAL';

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({ name, email, password, address, role: finalRole });
    return res.status(201).json({ user: user.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ message: 'Could not create user.', error: err.message });
  }
}

// Admin: list normal + admin users (store owners listed via /stores), with filtering and sorting
async function listUsers(req, res) {
  try {
    const { name, email, address, role, sortBy, sortDir } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;

    const order = [];
    if (sortBy && SORTABLE_FIELDS.includes(sortBy)) {
      order.push([sortBy, sortDir === 'desc' ? 'DESC' : 'ASC']);
    } else {
      order.push(['createdAt', 'DESC']);
    }

    const users = await User.findAll({
      where,
      order,
      attributes: { exclude: ['password'] },
    });

    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: 'Could not fetch users.', error: err.message });
  }
}

// Admin: view a single user's details, including store rating if they are a Store Owner
async function getUserById(req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Store, as: 'ownedStore' }],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let payload = user.toJSON();

    if (user.role === 'STORE_OWNER' && user.ownedStore) {
      const avg = await Rating.findOne({
        where: { storeId: user.ownedStore.id },
        attributes: [[sequelize.fn('AVG', sequelize.col('value')), 'avgRating']],
        raw: true,
      });
      payload.storeRating = avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(2) : null;
    }

    return res.json({ user: payload });
  } catch (err) {
    return res.status(500).json({ message: 'Could not fetch user.', error: err.message });
  }
}

// Admin dashboard summary counts
async function getDashboardStats(req, res) {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);

    return res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load dashboard stats.', error: err.message });
  }
}

module.exports = { createUser, listUsers, getUserById, getDashboardStats };
