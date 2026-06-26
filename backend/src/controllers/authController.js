const { User } = require('../models');
const { signToken } = require('../utils/jwt');
const bcrypt = require('bcryptjs');

// Normal users self-register via this endpoint. Admins are created separately.
async function signup(req, res) {
  try {
    const { name, email, password, address } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      password,
      address,
      role: 'NORMAL',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ message: 'Could not complete sign up.', error: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const matches = await user.checkPassword(password);
    if (!matches) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ message: 'Could not complete login.', error: err.message });
  }
}

async function getMe(req, res) {
  return res.json({ user: req.user.toSafeJSON() });
}

async function updatePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required.' });
    }

    const user = await User.findByPk(req.user.id);
    const matches = await user.checkPassword(currentPassword);
    if (!matches) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    const passwordPattern = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]).{8,16}$/;
    if (!passwordPattern.test(newPassword)) {
      return res.status(400).json({
        message:
          'New password must be 8-16 characters and include at least one uppercase letter and one special character.',
      });
    }

    user.password = newPassword; // hashed by beforeUpdate hook
    await user.save();

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Could not update password.', error: err.message });
  }
}

module.exports = { signup, login, getMe, updatePassword };
