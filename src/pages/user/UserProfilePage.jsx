import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, MapPin, Phone, User } from 'lucide-react';
import CityCombobox from '../../components/common/CityCombobox.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCities } from '../../context/CityContext.jsx';
import { authService } from '../../services/authService.js';
import { userService } from '../../services/userService.js';
import {
  INDIAN_PHONE_REGEX,
  hasMinTrimmedLength,
  isValidCityName,
} from '../../utils/formatters.js';

export default function UserProfilePage() {
  const { user, updateAuthUser } = useAuth();
  const { addCity } = useCities();
  const [profileStatus, setProfileStatus] = useState({ type: '', message: '' });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || 'Nagpur',
    },
  });

  const passwordForm = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || 'Nagpur',
      });
    }
  }, [user, profileForm]);

  const currentPasswordValue = passwordForm.watch('currentPassword');
  const newPasswordValue = passwordForm.watch('newPassword');

  const handleProfileSubmit = async (values) => {
    setProfileStatus({ type: '', message: '' });
    try {
      const savedCity = addCity(values.city) || values.city.trim();
      const updated = await userService.updateUser(user.id, {
        name: values.name.trim(),
        phone: values.phone.trim(),
        city: savedCity,
      });
      updateAuthUser(updated);
      setProfileStatus({
        type: 'success',
        message: 'Your profile details have been updated.',
      });
    } catch (error) {
      setProfileStatus({
        type: 'error',
        message: error.message || 'Unable to update profile.',
      });
    }
  };

  const handlePasswordSubmit = async (values) => {
    setPasswordStatus({ type: '', message: '' });
    try {
      await authService.changePassword(user.id, values.currentPassword, values.newPassword);
      passwordForm.reset();
      setPasswordStatus({
        type: 'success',
        message: 'Password updated successfully.',
      });
    } catch (error) {
      setPasswordStatus({
        type: 'error',
        message: error.message || 'Failed to update password.',
      });
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          Account Settings
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
          Profile & Security
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Personal Information
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] mt-0.5">
              Keep your Indian contact number and preferred city up to date.
            </p>
          </div>

          {profileStatus.message && (
            <div
              role={profileStatus.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${
                profileStatus.type === 'error'
                  ? 'bg-red-500/10 border-red-500/25 text-red-600 dark:text-red-400'
                  : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {profileStatus.type === 'error' ? (
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
              )}
              <span>{profileStatus.message}</span>
            </div>
          )}

          <form
            onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-glass opacity-65 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-sm font-medium">
                Full Name
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="profile-name"
                  type="text"
                  className="input-glass pl-10"
                  {...profileForm.register('name', {
                    required: 'Full name is required.',
                    validate: (value) =>
                      hasMinTrimmedLength(value, 3) || 'Enter at least 3 characters.',
                  })}
                />
              </div>
              {profileForm.formState.errors.name && (
                <p className="text-xs text-[#EF4444]">
                  {profileForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="block text-sm font-medium">
                Indian Mobile Number
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="profile-phone"
                  type="tel"
                  maxLength={10}
                  className="input-glass pl-10 font-mono tabular-nums"
                  {...profileForm.register('phone', {
                    required: 'Mobile number is required.',
                    validate: (value) =>
                      INDIAN_PHONE_REGEX.test(String(value || '').trim()) ||
                      'Enter a valid 10-digit Indian mobile number.',
                  })}
                />
              </div>
              {profileForm.formState.errors.phone && (
                <p className="text-xs text-[#EF4444]">
                  {profileForm.formState.errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-city" className="block text-sm font-medium">
                Preferred City
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-[#6B7280] dark:text-[#737373]"
                />
                <Controller
                  name="city"
                  control={profileForm.control}
                  rules={{
                    required: 'Preferred city is required.',
                    validate: (value) =>
                      isValidCityName(value) || 'Enter a valid city name (at least 2 letters).',
                  }}
                  render={({ field }) => (
                    <CityCombobox
                      id="profile-city"
                      hasLeadingIcon
                      value={field.value || ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Select or write your city..."
                    />
                  )}
                />
              </div>
              {profileForm.formState.errors.city && (
                <p className="text-xs text-[#EF4444]">
                  {profileForm.formState.errors.city.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={profileForm.formState.isSubmitting}
              className="btn-primary"
            >
              {profileForm.formState.isSubmitting ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Change Password
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] mt-0.5">
              Update your account password stored in the JSON Server mock database.
            </p>
          </div>

          {passwordStatus.message && (
            <div
              role={passwordStatus.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${
                passwordStatus.type === 'error'
                  ? 'bg-red-500/10 border-red-500/25 text-red-600 dark:text-red-400'
                  : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {passwordStatus.type === 'error' ? (
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
              )}
              <span>{passwordStatus.message}</span>
            </div>
          )}

          <form
            onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <label htmlFor="pw-current" className="block text-sm font-medium">
                Current Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="pw-current"
                  type={showCurrentPw ? 'text' : 'password'}
                  className="input-glass pl-10 pr-10"
                  {...passwordForm.register('currentPassword', {
                    required: 'Current password is required.',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw((prev) => !prev)}
                  aria-label={showCurrentPw ? 'Hide current password' : 'Show current password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] cursor-pointer"
                >
                  {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwordForm.formState.errors.currentPassword && (
                <p className="text-xs text-[#EF4444]">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pw-new" className="block text-sm font-medium">
                New Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="pw-new"
                  type={showNewPw ? 'text' : 'password'}
                  className="input-glass pl-10 pr-10"
                  {...passwordForm.register('newPassword', {
                    required: 'New password is required.',
                    minLength: { value: 6, message: 'Minimum 6 characters required.' },
                    pattern: {
                      value: /^(?=.*[A-Za-z])(?=.*\d).+$/,
                      message: 'Include at least one letter and one number.',
                    },
                    validate: (value) =>
                      !currentPasswordValue ||
                      value !== currentPasswordValue ||
                      'New password must be different from your current password.',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((prev) => !prev)}
                  aria-label={showNewPw ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] cursor-pointer"
                >
                  {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwordForm.formState.errors.newPassword && (
                <p className="text-xs text-[#EF4444]">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pw-confirm" className="block text-sm font-medium">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="pw-confirm"
                  type="password"
                  className="input-glass pl-10"
                  {...passwordForm.register('confirmPassword', {
                    required: 'Please confirm your new password.',
                    validate: (value) =>
                      value === newPasswordValue || 'Passwords do not match.',
                  })}
                />
              </div>
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-xs text-[#EF4444]">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={passwordForm.formState.isSubmitting}
              className="btn-secondary"
            >
              {passwordForm.formState.isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
