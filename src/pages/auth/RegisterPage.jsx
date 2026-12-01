import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  UserCheck,
} from 'lucide-react';
import CityCombobox from '../../components/common/CityCombobox.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCities } from '../../context/CityContext.jsx';
import { authService } from '../../services/authService.js';
import {
  EMAIL_REGEX,
  INDIAN_PHONE_REGEX,
  hasMinTrimmedLength,
  isValidCityName,
} from '../../utils/formatters.js';

export default function RegisterPage() {
  const { isAuthenticated, isAdmin, register: registerUser } = useAuth();
  const { addCity } = useCities();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      city: 'Nagpur',
      password: '',
      confirmPassword: '',
    },
  });

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/user'} replace />;
  }

  const passwordValue = watch('password');

  const fromLocation = location.state?.from;
  const redirectTarget =
    fromLocation && !fromLocation.pathname.startsWith('/admin')
      ? `${fromLocation.pathname}${fromLocation.search || ''}`
      : '/user';
  const redirectReason = location.state?.reason;

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const savedCity = addCity(values.city) || values.city.trim();
      await registerUser({
        name: values.name,
        email: values.email,
        phone: values.phone,
        city: savedCity,
        password: values.password,
      });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Unable to create account. Please try again.');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-fade-in">
      <div className="glass-card rounded-2xl p-7 sm:p-10 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Resident Registration
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
            Create Your Account
          </h1>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            Save favourite homes, send verified rental requests, and track approvals across India.
          </p>
        </div>

        {redirectReason && !serverError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#2563EB]/10 border border-[#2563EB]/25 text-xs sm:text-sm text-[#1D4ED8] dark:text-[#60A5FA]">
            <UserCheck size={17} className="shrink-0 mt-0.5" />
            <span>{redirectReason}</span>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-sm text-red-600 dark:text-red-400"
          >
            <AlertCircle size={17} className="shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="reg-name"
              className="block text-sm font-medium text-[#111827] dark:text-white"
            >
              Full Name
            </label>
            <div className="relative">
              <User
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
              />
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Aarav Kulkarni"
                className="input-glass pl-10"
                {...register('name', {
                  required: 'Full name is required.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 3) || 'Full name must be at least 3 characters.',
                })}
              />
            </div>
            {errors.name && (
              <p className="text-xs text-[#EF4444]">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.in"
                  className="input-glass pl-10"
                  {...register('email', {
                    required: 'Email address is required.',
                    validate: async (value) => {
                      const trimmed = String(value || '').trim();
                      if (!EMAIL_REGEX.test(trimmed)) {
                        return 'Enter a valid email address.';
                      }
                      try {
                        const exists = await authService.checkEmailExists(trimmed);
                        return exists ? 'This email is already registered.' : true;
                      } catch {
                        return true;
                      }
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[#EF4444]">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-phone"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Indian Mobile Number
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="98XXXXXXXX"
                  className="input-glass pl-10 font-mono tabular-nums"
                  {...register('phone', {
                    required: 'Mobile number is required.',
                    validate: async (value) => {
                      const trimmed = String(value || '').trim();
                      if (!INDIAN_PHONE_REGEX.test(trimmed)) {
                        return 'Enter a valid 10-digit Indian mobile number.';
                      }
                      try {
                        const exists = await authService.checkPhoneExists(trimmed);
                        return exists ? 'This mobile number is already registered.' : true;
                      } catch {
                        return true;
                      }
                    },
                  })}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-[#EF4444]">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reg-city"
              className="block text-sm font-medium text-[#111827] dark:text-white"
            >
              Preferred City
            </label>
            <div className="relative">
              <MapPin
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-[#6B7280] dark:text-[#737373]"
              />
              <Controller
                name="city"
                control={control}
                rules={{
                  required: 'Preferred city is required.',
                  validate: (value) =>
                    isValidCityName(value) || 'Enter a valid city name (at least 2 letters).',
                }}
                render={({ field }) => (
                  <CityCombobox
                    id="reg-city"
                    hasLeadingIcon
                    value={field.value || ''}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="Select or write your city..."
                  />
                )}
              />
            </div>
            {errors.city && (
              <p className="text-xs text-[#EF4444]">{errors.city.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-password"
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
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 6 characters"
                  className="input-glass pl-10 pr-10"
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters.',
                    },
                    pattern: {
                      value: /^(?=.*[A-Za-z])(?=.*\d).+$/,
                      message: 'Include at least one letter and one number.',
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

            <div className="space-y-1.5">
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className="input-glass pl-10 pr-10"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password.',
                    validate: (value) =>
                      value === passwordValue || 'Passwords do not match.',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] dark:text-[#737373] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-[#EF4444]">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-sm text-center text-[#4B5563] dark:text-[#A3A3A3]">
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
