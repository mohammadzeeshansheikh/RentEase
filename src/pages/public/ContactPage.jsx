import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import CityCombobox from '../../components/common/CityCombobox.jsx';
import { useCities } from '../../context/CityContext.jsx';
import {
  EMAIL_REGEX,
  INDIAN_PHONE_REGEX,
  hasMinTrimmedLength,
  isValidCityName,
} from '../../utils/formatters.js';

export default function ContactPage() {
  const { addCity } = useCities();
  const [submittedData, setSubmittedData] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      city: 'Nagpur',
      message: '',
    },
  });

  const onSubmit = (values) => {
    const savedCity = addCity(values.city) || values.city.trim();
    setSubmittedData({
      ...values,
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      city: savedCity,
      message: values.message.trim(),
    });
    reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 animate-fade-in">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          Contact RentEase
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101828] dark:text-white">
          Speak With Our Rental Support Team
        </h1>
        <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A3A3A3]">
          Questions about property availability, site visits, or owner listings? Send us a message
          and our regional coordinator will respond promptly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#2563EB] dark:text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#101828] dark:text-white">
                  Headquarters (Nagpur)
                </p>
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                  West High Court Road, Dharampeth, Nagpur, Maharashtra 440010
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone size={18} className="text-[#2563EB] dark:text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#101828] dark:text-white">
                  Helpline (India)
                </p>
                <p className="font-mono text-sm tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
                  +91 98230 11223
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail size={18} className="text-[#2563EB] dark:text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#101828] dark:text-white">Email</p>
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">support@rentease.in</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock size={18} className="text-[#2563EB] dark:text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#101828] dark:text-white">
                  Support Hours
                </p>
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                  Monday – Saturday · 9:00 AM to 7:00 PM IST
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-8 space-y-6">
          {submittedData && (
            <div
              role="status"
              className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-sm text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Message received</p>
                <p className="mt-0.5">
                  Thank you, {submittedData.name}. Our {submittedData.city} team will contact you at{' '}
                  {submittedData.email} shortly.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Your full name"
                  className="input-glass"
                  {...register('name', {
                    required: 'Full name is required.',
                    validate: (value) =>
                      hasMinTrimmedLength(value, 3) || 'Enter at least 3 characters.',
                  })}
                />
                {errors.name && (
                  <p className="text-xs text-[#EF4444]">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="name@example.in"
                  className="input-glass"
                  {...register('email', {
                    required: 'Email address is required.',
                    validate: (value) =>
                      EMAIL_REGEX.test(String(value || '').trim()) ||
                      'Enter a valid email address.',
                  })}
                />
                {errors.email && (
                  <p className="text-xs text-[#EF4444]">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-phone"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Indian Mobile Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  maxLength={10}
                  placeholder="98XXXXXXXX"
                  className="input-glass font-mono tabular-nums"
                  {...register('phone', {
                    required: 'Mobile number is required.',
                    validate: (value) =>
                      INDIAN_PHONE_REGEX.test(String(value || '').trim()) ||
                      'Enter a valid 10-digit Indian mobile number.',
                  })}
                />
                {errors.phone && (
                  <p className="text-xs text-[#EF4444]">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-city"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  City
                </label>
                <Controller
                  name="city"
                  control={control}
                  rules={{
                    required: 'City is required.',
                    validate: (value) =>
                      isValidCityName(value) || 'Enter a valid city name (at least 2 letters).',
                  }}
                  render={({ field }) => (
                    <CityCombobox
                      id="contact-city"
                      value={field.value || ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Select or write city..."
                    />
                  )}
                />
                {errors.city && (
                  <p className="text-xs text-[#EF4444]">{errors.city.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                placeholder="Tell us what kind of property or assistance you are looking for..."
                className="input-glass py-3"
                {...register('message', {
                  required: 'Please enter your message.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 10) || 'Message must be at least 10 characters.',
                })}
              />
              {errors.message && (
                <p className="text-xs text-[#EF4444]">{errors.message.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
