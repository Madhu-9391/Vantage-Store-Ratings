const express = require('express');
const router = express.Router();
const { submitRating, updateRating } = require('../controllers/ratingController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { ratingRule, handleValidation } = require('../middleware/validators');
const { body } = require('express-validator');

const storeIdRule = body('storeId').isInt().withMessage('storeId must be a valid integer.');

router.use(requireAuth, requireRole('NORMAL'));

router.post('/', [storeIdRule, ratingRule, handleValidation], submitRating);
router.put('/', [storeIdRule, ratingRule, handleValidation], updateRating);

module.exports = router;
