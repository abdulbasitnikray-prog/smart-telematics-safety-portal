import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { AuthLayout } from '../../shared/layouts/AuthLayout';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { ErrorMessage } from '../../shared/components/ErrorMessage';
import { DemoAccountCreationForm } from '../../shared/components/DemoAccountCreationForm';
import { useAuth } from '../../shared/hooks/useAuth';
import { getErrorMessage, isDemoMode } from '../../shared/services/api';

export const OperatorLoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(import.meta.env.DEV || isDemoMode ? 'operator1@telematics.com' : '');
  const [password, setPassword] = useState(import.meta.env.DEV || isDemoMode ? 'Operator@123' : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [creatingAccount, setCreatingAccount] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/operator/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Operator Sign In"
      subtitle="Scan equipment QR codes & complete safety inspections"
      badge="Mobile Operator Portal"
    >
      {creatingAccount ? (
        <DemoAccountCreationForm roles={['OPERATOR']} onCancel={() => setCreatingAccount(false)} />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <ErrorMessage message={error} />}

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="operator1@telematics.com"
            required
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Button
            type="submit"
            variant="success"
            size="lg"
            className="w-full"
            isLoading={loading}
            leftIcon={<LogIn className="h-5 w-5" />}
          >
            Sign In to Operator Portal
          </Button>

          {(import.meta.env.DEV || isDemoMode) && (
            <div className="rounded-lg border border-slate-700/70 bg-slate-900/60 p-3 text-xs text-slate-400">
              <p className="font-semibold text-slate-300">Presentation demo accounts:</p>
              <p className="mt-0.5">operator1@telematics.com / Operator@123</p>
              {isDemoMode && (
                <>
                  <p>operator2@telematics.com / Operator@123</p>
                  <p>operator3@telematics.com / Operator@123</p>
                  <p className="mt-2 text-amber-300">
                    Created accounts stay in this browser. Sample activity resets when you reload.
                  </p>
                </>
              )}
            </div>
          )}

          {isDemoMode && (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => {
                setError(null);
                setCreatingAccount(true);
              }}
            >
              Create New Account
            </Button>
          )}

          <div className="text-center text-xs text-slate-400">
            Supervisor or Admin?{' '}
            <Link to="/admin/login" className="font-medium text-blue-400 hover:underline">
              Go to Admin Login
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};
