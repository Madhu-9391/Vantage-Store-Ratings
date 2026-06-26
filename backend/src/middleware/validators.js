const { body, validationResult } = require('express-validator');

const nameRule = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters.');

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('Please provide a valid email address.')
  .normalizeEmail();

const addressRule = body('address')
  .trim()
  .isLength({ min: 1, max: 400 })
  .withMessage('Address must be at most 400 characters.');

const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be between 8 and 16 characters.')
  .matches(/[A-Z]/)
  .withMessage('Password must include at least one uppercase letter.')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]/)
  .withMessage('Password must include at least one special character.');

const ratingRule = body('value')
  .isInt({ min: 1, max: 5 })
  .withMessage('Rating must be an integer between 1 and 5.');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  ratingRule,
  handleValidation,
};
