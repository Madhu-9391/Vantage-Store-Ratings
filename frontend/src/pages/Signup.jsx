import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Field from '../components/Field';
import Button from '../components/Button';
import AuthLayout from '../components/AuthLayout';

const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]).{8,16}$/;

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 20 || form.name.trim().length > 60) {
    errors.name = 'Name must be between 20 and 60 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (form.address.trim().length === 0 || form.address.length > 400) {
    errors.address = 'Address is required and must be 400 characters or fewer.';
  }
  if (!PASSWORD_PATTERN.test(form.password)) {
    errors.password = '8-16 characters, with at least one uppercase letter and one special character.';
  }
  return errors;
}

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();

  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      const user = await signup(form);
      showToast(`Account created. Welcome, ${user.name.split(' ')[0]}.`);
      navigate('/stores');
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      subtitle="Join Vantage to rate the stores you visit."
    >
      <form onSubmit={handleSubmit} className="auth-form">
        <Field
          label="Full name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          hint={!errors.name ? '20–60 characters' : undefined}
          placeholder="e.g. Alexandra Beatrice Montgomery"
          required
        />
        <Field
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <Field
          label="Address"
          value={form.address}
          onChange={update('address')}
          error={errors.address}
          hint={!errors.address ? 'Up to 400 characters' : undefined}
          placeholder="Street, city, country"
          required
        />
        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          hint={!errors.password ? '8–16 characters, 1 uppercase, 1 special character' : undefined}
          autoComplete="new-password"
          required
        />
        {submitError && <p className="auth-form__error">{submitError}</p>}
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Create account
        </Button>
      </form>

      <p className="auth-layout__switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
