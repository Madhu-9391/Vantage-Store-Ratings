const { Op } = require('sequelize');
const { Store, User, Rating, sequelize } = require('../models');

const SORTABLE_FIELDS = ['name', 'email', 'address', 'createdAt'];

// Admin: create a new store, optionally assigning an existing Store Owner user
async function createStore(req, res) {
  try {
    const { name, email, address, ownerId } = req.body;

    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner) {
        return res.status(404).json({ message: 'Selected store owner account does not exist.' });
      }
      if (owner.role !== 'STORE_OWNER') {
        return res.status(400).json({ message: 'Selected user is not registered as a Store Owner.' });
      }
      const alreadyOwns = await Store.findOne({ where: { ownerId } });
      if (alreadyOwns) {
        return res.status(409).json({ message: 'This user already owns a store.' });
      }
    }

    const store = await Store.create({ name, email, address, ownerId: ownerId || null });
    return res.status(201).json({ store });
  } catch (err) {
    return res.status(500).json({ message: 'Could not create store.', error: err.message });
  }
}

// Shared helper: attach computed average rating (and a given user's own rating) to a list of stores
async function attachRatingData(stores, userId) {
  const storeIds = stores.map((s) => s.id);
  if (storeIds.length === 0) return [];

  const averages = await Rating.findAll({
    where: { storeId: storeIds },
    attributes: ['storeId', [sequelize.fn('AVG', sequelize.col('value')), 'avgRating'], [sequelize.fn('COUNT', sequelize.col('id')), 'ratingCount']],
    group: ['storeId'],
    raw: true,
  });

  const avgMap = {};
  averages.forEach((a) => {
    avgMap[a.storeId] = {
      avg: a.avgRating ? parseFloat(a.avgRating) : null,
      count: parseInt(a.ratingCount, 10) || 0,
    };
  });

  let myRatingsMap = {};
  if (userId) {
    const myRatings = await Rating.findAll({
      where: { storeId: storeIds, userId },
      raw: true,
    });
    myRatings.forEach((r) => {
      myRatingsMap[r.storeId] = r.value;
    });
  }

  return stores.map((s) => {
    const json = s.toJSON ? s.toJSON() : s;
    const ratingInfo = avgMap[json.id] || { avg: null, count: 0 };
    return {
      ...json,
      averageRating: ratingInfo.avg ? parseFloat(ratingInfo.avg.toFixed(2)) : null,
      ratingCount: ratingInfo.count,
      myRating: userId ? myRatingsMap[json.id] || null : undefined,
    };
  });
}

// Admin: list all stores with computed average rating, filterable and sortable
async function listStoresAdmin(req, res) {
  try {
    const { name, email, address, sortBy, sortDir } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const order = [];
    if (sortBy && SORTABLE_FIELDS.includes(sortBy)) {
      order.push([sortBy, sortDir === 'desc' ? 'DESC' : 'ASC']);
    } else {
      order.push(['createdAt', 'DESC']);
    }

    const stores = await Store.findAll({ where, order });
    const enriched = await attachRatingData(stores, null);

    return res.json({ stores: enriched });
  } catch (err) {
    return res.status(500).json({ message: 'Could not fetch stores.', error: err.message });
  }
}

// Normal user: list / search stores by name and address, with their own submitted rating included
async function listStoresForUser(req, res) {
  try {
    const { search, sortBy, sortDir } = req.query;

    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
      ];
    }

    const order = [];
    if (sortBy && SORTABLE_FIELDS.includes(sortBy)) {
      order.push([sortBy, sortDir === 'desc' ? 'DESC' : 'ASC']);
    } else {
      order.push(['name', 'ASC']);
    }

    const stores = await Store.findAll({ where, order });
    const enriched = await attachRatingData(stores, req.user.id);

    return res.json({ stores: enriched });
  } catch (err) {
    return res.status(500).json({ message: 'Could not fetch stores.', error: err.message });
  }
}

// Store Owner: dashboard - list of raters and average rating for their own store
async function getOwnerDashboard(req, res) {
  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    if (!store) {
      return res.status(404).json({ message: 'No store is currently linked to your account.' });
    }

    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });

    const avgResult = await Rating.findOne({
      where: { storeId: store.id },
      attributes: [[sequelize.fn('AVG', sequelize.col('value')), 'avgRating']],
      raw: true,
    });

    const averageRating = avgResult && avgResult.avgRating
      ? parseFloat(parseFloat(avgResult.avgRating).toFixed(2))
      : null;

    return res.json({
      store,
      averageRating,
      totalRatings: ratings.length,
      raters: ratings.map((r) => ({
        ratingId: r.id,
        value: r.value,
        submittedAt: r.createdAt,
        user: r.user,
      })),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Could not load store dashboard.', error: err.message });
  }
}

module.exports = {
  createStore,
  listStoresAdmin,
  listStoresForUser,
  getOwnerDashboard,
};
