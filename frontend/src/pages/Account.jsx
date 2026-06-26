import { useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Field from '../components/Field';
import Button from '../components/Button';
import { RoleBadge } from '../components/Badge';
import '../styles/page.css';
import '../styles/Account.css';

const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]).{8,16}$/;

export default function Account() {
  const { user } = useAuth();
  const showToast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};

    if (!currentPassword) nextErrors.currentPassword = 'Enter your current password.';
    if (!PASSWORD_PATTERN.test(newPassword)) {
      nextErrors.newPassword = '8-16 characters, with at least one uppercase letter and one special character.';
    }
    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      showToast('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update password.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Account</h1>
          <p className="page__subtitle">Manage your profile and password.</p>
        </div>
      </header>

      <div className="account__layout">
        <div className="account__profile">
          <div className="account__avatar">{user.name.charAt(0).toUpperCase()}</div>
          <h3>{user.name}</h3>
          <p>{user.email}</p>
          <p className="account__address">{user.address}</p>
          <RoleBadge role={user.role} />
        </div>

        <form className="account__form" onSubmit={handleSubmit}>
          <h3 className="account__form-title">Change password</h3>
          <Field
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={errors.currentPassword}
            autoComplete="current-password"
            required
          />
          <Field
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={errors.newPassword}
            hint={!errors.newPassword ? '8–16 characters, 1 uppercase, 1 special character' : undefined}
            autoComplete="new-password"
            required
          />
          <Field
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
            required
          />
          <Button type="submit" loading={loading}>
            Update password
          </Button>
        </form>
      </div>
    </div>
  );
}
