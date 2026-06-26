const express = require('express');
const router = express.Router();
const {
  createUser,
  listUsers,
  getUserById,
  getDashboardStats,
} = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  handleValidation,
} = require('../middleware/validators');

router.use(requireAuth, requireRole('ADMIN'));

router.get('/dashboard-stats', getDashboardStats);
router.get('/', listUsers);
router.get('/:id', getUserById);
router.post(
  '/',
  [nameRule, emailRule, addressRule, passwordRule, handleValidation],
  createUser
);

module.exports = router;
