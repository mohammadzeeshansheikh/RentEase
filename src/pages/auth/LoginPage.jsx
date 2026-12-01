import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Search,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { userService } from '../../services/userService.js';
import { EMAIL_REGEX, INDIAN_PHONE_REGEX } from '../../utils/formatters.js';

const SEEDED_PASSWORDS = {
  'u-admin-1': 'Admin@123',
  'u-1': 'User@123',
  'u-2': 'User@123',
  'u-3': 'User@123',
  'u-4': 'User@123',
  'u-5': 'User@123',
};

function isValidIdentifier(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  if (EMAIL_REGEX.test(trimmed)) return true;
  const digits = trimmed.replace(/\D/g, '');
  const phone = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return INDIAN_PHONE_REGEX.test(phone);
}

export default function LoginPage() {
  const { isAuthenticated, isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [existingAccounts, setExistingAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [accountFilter, setAccountFilter] = useState('ALL');
  const [accountSearch, setAccountSearch] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectionNote, setSelectionNote] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  useEffect(() => {
    let active = true;
    userService
      .getAllUsers()
      .then((users) => {
        if (!active) return;
        setExistingAccounts(users);
      })
      .catch(() => {
        if (!active) return;
        setExistingAccounts([]);
      })
      .finally(() => {
        if (active) setLoadingAccounts(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredAccounts = useMemo(() => {
    const query = accountSearch.trim().toLowerCase();
    return existingAccounts.filter((account) => {
      if (accountFilter === 'USER' && account.role !== 'USER') return false;
      if (accountFilter === 'ADMIN' && account.role !== 'ADMIN') return false;
      if (!query) return true;
      return (
        account.name?.toLowerCase().includes(query) ||
        account.email?.toLowerCase().includes(query) ||
        account.city?.toLowerCase().includes(query) ||
        String(account.phone || '').includes(query)
      );
    });
  }, [existingAccounts, accountFilter, accountSearch]);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/user'} replace />;
  }

  const fromLocation = location.state?.from;
  const fromPath = fromLocation ? `${fromLocation.pathname}${fromLocation.search || ''}` : '';

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const loggedInUser = await login(values.identifier, values.password);
      if (loggedInUser.role === 'ADMIN') {
        const target = fromPath && fromPath.startsWith('/admin') ? fromPath : '/admin';
        navigate(target, { replace: true });
      } else {
        const target = fromPath && !fromPath.startsWith('/admin') ? fromPath : '/user';
        navigate(target, { replace: true });
      }
    } catch (error) {
      setServerError(error.message || 'Unable to login. Please verify your credentials.');
    }
  };

  const handleSelectExistingAccount = (account) => {
    setServerError('');
    setSelectedAccountId(account.id);
    setValue('identifier', account.email, { shouldValidate: true });

    const knownPassword = SEEDED_PASSWORDS[account.id];
    if (knownPassword) {
      setValue('password', knownPassword, { shouldValidate: true });
      setSelectionNote(`Filled demo credentials for ${account.name}. Click Login to continue.`);
    } else {
      setValue('password', '', { shouldValidate: false });
      setSelectionNote(`Selected ${account.name}. Enter your account password to login.`);
      setFocus('password');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 glass-card rounded-2xl p-7 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              Existing Member Access
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
              Login to Your Account
            </h1>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
              Already registered on RentEase? Enter your email address or 10-digit Indian mobile
              number to continue.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-sm text-red-600 dark:text-red-400"
            >
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {selectionNote && !serverError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#2563EB]/10 border border-[#2563EB]/25 text-xs sm:text-sm text-[#1D4ED8] dark:text-[#60A5FA]">
              <UserCheck size={16} className="shrink-0 mt-0.5" />
              <span>{selectionNote}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="login-identifier"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Email Address or Mobile Number
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="name@example.in or 9820456712"
                  className="input-glass pl-10"
                  {...register('identifier', {
                    required: 'Email address or 10-digit mobile number is required.',
                    validate: (value) =>
                      isValidIdentifier(value) ||
                      'Enter a valid email address or 10-digit Indian mobile number.',
                  })}
                />
              </div>
              {errors.identifier && (
                <p className="text-xs text-[#EF4444]">{errors.identifier.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="input-glass pl-10 pr-10"
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters.',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] dark:text-[#737373] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#EF4444]">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <LogIn size={16} aria-hidden="true" />
              <span>{isSubmitting ? 'Logging in...' : 'Login'}</span>
            </button>
          </form>

          <p className="text-sm text-center text-[#4B5563] dark:text-[#A3A3A3] pt-2 border-t border-black/10 dark:border-white/10">
            New to RentEase?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </section>

        <aside className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Existing Accounts
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3]">
              Select a registered member below to auto-fill login details. You can also login by
              typing any existing member’s 10-digit mobile number.
            </p>
          </div>

          <div className="flex items-center gap-4 border-b border-black/10 dark:border-white/10 text-xs font-medium">
            {[
              { id: 'ALL', label: `All (${existingAccounts.length})` },
              {
                id: 'USER',
                label: `Residents (${existingAccounts.filter((u) => u.role === 'USER').length})`,
              },
              {
                id: 'ADMIN',
                label: `Admin (${existingAccounts.filter((u) => u.role === 'ADMIN').length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAccountFilter(tab.id)}
                className={`pb-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  accountFilter === tab.id
                    ? 'border-[#2563EB] dark:border-[#3B82F6] text-[#2563EB] dark:text-[#3B82F6]'
                    : 'border-transparent text-[#6B7280] dark:text-[#737373] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
            />
            <input
              type="search"
              value={accountSearch}
              onChange={(event) => setAccountSearch(event.target.value)}
              placeholder="Search existing name, email, city, or phone..."
              aria-label="Search existing accounts"
              className="input-glass pl-9 py-2 text-xs"
            />
          </div>

          {loadingAccounts ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 rounded-xl bg-black/5 dark:bg-white/5 animate-pulse"
                />
              ))}
            </div>
          ) : filteredAccounts.length === 0 ? (
            <p className="text-xs text-[#6B7280] dark:text-[#737373] py-6 text-center">
              No existing accounts match that search.
            </p>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredAccounts.map((account) => {
                const isSelected = selectedAccountId === account.id;
                const isInactive = account.status !== 'ACTIVE';
                return (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => handleSelectExistingAccount(account)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#2563EB]/8 dark:bg-[#3B82F6]/12'
                        : 'border-black/10 dark:border-white/10 hover:border-black/25 dark:hover:border-white/25 bg-white/40 dark:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">
                          {account.name}
                        </p>
                        <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] truncate">
                          {account.email}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold shrink-0 flex items-center gap-1 ${
                          account.role === 'ADMIN'
                            ? 'text-[#2563EB] dark:text-[#60A5FA]'
                            : 'text-[#4B5563] dark:text-[#A3A3A3]'
                        }`}
                      >
                        {isSelected && <Check size={12} aria-hidden="true" />}
                        {account.role === 'ADMIN' ? 'Admin' : 'Resident'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#6B7280] dark:text-[#737373]">
                      <span className="font-mono tabular-nums">+91 {account.phone}</span>
                      <span>
                        {account.city}
                        {isInactive ? ' · Inactive' : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
