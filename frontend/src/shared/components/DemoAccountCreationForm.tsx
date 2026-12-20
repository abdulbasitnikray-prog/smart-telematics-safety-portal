import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';
import { Input } from './Input';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, isDemoMode, api } from '../services/api';
import { Role } from '../types';

interface DemoAccountCreationFormProps {
  roles: Role[];
  onCancel: () => void;
}

export const DemoAccountCreationForm: React.FC<DemoAccountCreationFormProps> = ({ roles, onCancel }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(roles[0]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isDemoMode) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response = await api.post<{
        success: boolean;
        data: unknown;
        message?: string;
      }>('/auth/register', {
        name: name.trim(),
        email: normalizedEmail,
        employeeId: employeeId.trim(),
        password,
        role,
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Could not create the demo account.');
      }

      await login(normalizedEmail, password);
      navigate(role === 'OPERATOR' ? '/operator/dashboard' : '/admin/dashboard');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-white">Create a demo account</h2>
        <p className="mt-1 text-sm text-slate-400">
          This account is saved only in this browser. Do not use a real password.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      <Input
        label="Full Name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        autoComplete="name"
        required
      />

      <Input
        label="Email Address"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        autoComplete="email"
        required
      />

      <Input label="Employee ID" value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} required />

      {roles.length > 1 ? (
        <div className="space-y-1.5">
          <label htmlFor="demo-account-role" className="block text-sm font-medium text-slate-200">
            Account Type
          </label>
          <select
            id="demo-account-role"
            value={role}
            onChange={(event) => {
              const selectedRole = roles.find((option) => option === event.target.value);
              if (selectedRole) setRole(selectedRole);
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            {roles.map((option) => (
              <option key={option} value={option}>
                {option === 'ADMIN' ? 'Administrator' : 'Supervisor'}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="text-sm text-slate-300">Account type: Operator</p>
      )}

      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        autoComplete="new-password"
        minLength={12}
        helperText="At least 12 characters, including uppercase, lowercase, and a number."
        required
      />

      <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
        Create Account
      </Button>
      <Button type="button" variant="ghost" className="w-full" onClick={onCancel}>
        Back to Sign In
      </Button>
    </form>
  );
};
