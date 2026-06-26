const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createStore,
  listStoresAdmin,
  listStoresForUser,
  getOwnerDashboard,
} = require('../controllers/storeController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { emailRule, addressRule, handleValidation } = require('../middleware/validators');
const { User } = require('../models');
const { Op } = require('sequelize');

const storeNameRule = body('name')
  .trim()
  .isLength({ min: 1, max: 60 })
  .withMessage('Store name is required and must be at most 60 characters.');

// Admin: create a store
router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  [storeNameRule, emailRule, addressRule, handleValidation],
  createStore
);

// Admin: list all stores (with ratings)
router.get('/admin', requireAuth, requireRole('ADMIN'), listStoresAdmin);

// Admin: get list of users with role STORE_OWNER who do not yet own a store (for the create-store form)
router.get(
  '/available-owners',
  requireAuth,
  requireRole('ADMIN'),
  async (req, res) => {
    try {
      const owners = await User.findAll({
        where: { role: 'STORE_OWNER' },
        attributes: ['id', 'name', 'email'],
        include: [{ association: 'ownedStore', attributes: ['id'] }],
      });
      const available = owners.filter((o) => !o.ownedStore);
      res.json({ owners: available });
    } catch (err) {
      res.status(500).json({ message: 'Could not fetch available owners.', error: err.message });
    }
  }
);

// Store Owner: own dashboard
router.get('/owner/dashboard', requireAuth, requireRole('STORE_OWNER'), getOwnerDashboard);

// Normal user: browse / search stores
router.get('/', requireAuth, requireRole('NORMAL'), listStoresForUser);

module.exports = router;
