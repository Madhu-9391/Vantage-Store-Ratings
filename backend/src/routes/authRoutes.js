const express = require('express');
const router = express.Router();
const { signup, login, getMe, updatePassword } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  handleValidation,
} = require('../middleware/validators');

router.post(
  '/signup',
  [nameRule, emailRule, addressRule, passwordRule, handleValidation],
  signup
);

router.post('/login', login);
router.get('/me', requireAuth, getMe);
router.put('/password', requireAuth, updatePassword);

module.exports = router;
