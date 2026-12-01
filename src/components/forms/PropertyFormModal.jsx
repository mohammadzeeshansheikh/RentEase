import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  AlertCircle,
  ArrowUp,
  ImagePlus,
  Link2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import CityCombobox from '../common/CityCombobox.jsx';
import PropertyImage from '../common/PropertyImage.jsx';
import { useCities } from '../../context/CityContext.jsx';
import { isValidPhotoUrl, processDeviceImageFile } from '../../utils/imageUpload.js';
import {
  EMAIL_REGEX,
  FURNISHING_OPTIONS,
  INDIAN_PHONE_REGEX,
  PROPERTY_TYPES,
  RENTAL_PREFERENCES,
  formatTodayIN,
  hasMinTrimmedLength,
  isPastDate,
  isValidCityName,
  isValidIndianDate,
} from '../../utils/formatters.js';

const PRESET_IMAGES = [
  { label: 'Modern Apartment', url: '/images/properties/hero-apartment.jpg' },
  { label: 'Living Room Tour', url: '/images/properties/living-room-tour.jpg' },
  { label: 'Kitchen & Dining', url: '/images/properties/kitchen-dining-tour.jpg' },
  { label: 'Master Bedroom', url: '/images/properties/master-bedroom-tour.jpg' },
  { label: 'Urban Flat Living', url: '/images/properties/urban-flat-living.jpg' },
  { label: 'Luxury Villa', url: '/images/properties/luxury-villa.jpg' },
  { label: 'Independent House', url: '/images/properties/independent-house.jpg' },
  { label: 'Studio Apartment', url: '/images/properties/studio-apartment.jpg' },
  { label: 'PG / Co-Living', url: '/images/properties/pg-coliving.jpg' },
];

export default function PropertyFormModal({ isOpen, onClose, initialData = null, categories = [], onSave }) {
  const isEditing = Boolean(initialData);
  const { addCity } = useCities();
  const fileInputRef = useRef(null);
  const [serverError, setServerError] = useState('');
  const [selectedPreferences, setSelectedPreferences] = useState([]);
  const [photoList, setPhotoList] = useState([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (!isOpen) return;
    setServerError('');
    setPhotoError('');
    setPhotoUrlInput('');
    if (initialData) {
      setSelectedPreferences(initialData.tenantPreferences || []);
      setPhotoList(
        Array.isArray(initialData.images) && initialData.images.length > 0
          ? initialData.images
          : ['/images/properties/hero-apartment.jpg']
      );
      reset({
        title: initialData.title || '',
        propertyType: initialData.propertyType || 'Apartment',
        city: initialData.city || 'Nagpur',
        locality: initialData.locality || '',
        address: initialData.address || '',
        monthlyRent: initialData.monthlyRent ?? '',
        securityDeposit: initialData.securityDeposit ?? '',
        maintenanceCharges: initialData.maintenanceCharges ?? 0,
        bedrooms: initialData.bedrooms ?? 2,
        bathrooms: initialData.bathrooms ?? 2,
        areaSqFt: initialData.areaSqFt ?? 1000,
        furnishingStatus: initialData.furnishingStatus || 'Semi-Furnished',
        availabilityStatus: initialData.availabilityStatus || 'AVAILABLE',
        availableFrom: initialData.availableFrom || formatTodayIN(),
        parkingAvailability: initialData.parkingAvailability || 'Covered Car & Bike',
        waterSupply: initialData.waterSupply || '24x7 Corporation & Borewell',
        electricityAvailability: initialData.electricityAvailability || '24x7 Power Backup',
        amenitiesText: Array.isArray(initialData.amenities)
          ? initialData.amenities.join(', ')
          : '',
        ownerName: initialData.ownerName || 'Aarav Deshmukh',
        ownerPhone: initialData.ownerPhone || '9823011223',
        ownerEmail: initialData.ownerEmail || 'owners@rentease.in',
        description: initialData.description || '',
        featured: Boolean(initialData.featured),
      });
    } else {
      setSelectedPreferences(['Family Friendly', 'Parking Available']);
      setPhotoList([]);
      reset({
        title: '',
        propertyType: 'Apartment',
        city: 'Nagpur',
        locality: '',
        address: '',
        monthlyRent: '',
        securityDeposit: '',
        maintenanceCharges: 1500,
        bedrooms: 2,
        bathrooms: 2,
        areaSqFt: 1100,
        furnishingStatus: 'Semi-Furnished',
        availabilityStatus: 'AVAILABLE',
        availableFrom: formatTodayIN(),
        parkingAvailability: 'Covered Car & Bike',
        waterSupply: '24x7 Corporation & Borewell',
        electricityAvailability: '24x7 Power Backup',
        amenitiesText: 'Lift, 24/7 Security, Modular Kitchen, Balcony',
        ownerName: 'Aarav Deshmukh',
        ownerPhone: '9823011223',
        ownerEmail: 'owners@rentease.in',
        description: '',
        featured: false,
      });
    }
  }, [isOpen, initialData, reset]);

  if (!isOpen) return null;

  const togglePreference = (pref) => {
    setSelectedPreferences((prev) =>
      prev.includes(pref) ? prev.filter((item) => item !== pref) : [...prev, pref]
    );
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) {
      setPhotoError('Paste an image URL before adding.');
      return;
    }
    if (!isValidPhotoUrl(trimmed)) {
      setPhotoError('Enter a valid http(s) image URL or /images/... path.');
      return;
    }
    setPhotoError('');
    setPhotoList((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setPhotoUrlInput('');
  };

  const handleDeviceFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setPhotoError('');
    setUploadingPhotos(true);

    try {
      const processed = [];
      const errorsList = [];
      for (const file of files) {
        try {
          const dataUrl = await processDeviceImageFile(file);
          processed.push(dataUrl);
        } catch (err) {
          errorsList.push(err.message);
        }
      }
      if (processed.length > 0) {
        setPhotoList((prev) => [...prev, ...processed]);
      }
      if (errorsList.length > 0) {
        setPhotoError(errorsList[0]);
      }
    } finally {
      setUploadingPhotos(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddPreset = (url) => {
    setPhotoError('');
    setPhotoList((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  const handleMakePrimary = (index) => {
    if (index <= 0) return;
    setPhotoList((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(index, 1);
      return [chosen, ...next];
    });
  };

  const handleRemovePhoto = (index) => {
    setPhotoList((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (values) => {
    setServerError('');
    let finalPhotos = [...photoList];

    if (photoUrlInput.trim()) {
      if (!isValidPhotoUrl(photoUrlInput.trim())) {
        setPhotoError('Enter a valid http(s) image URL or /images/... path.');
        return;
      }
      if (!finalPhotos.includes(photoUrlInput.trim())) {
        finalPhotos.push(photoUrlInput.trim());
      }
    }

    if (finalPhotos.length === 0) {
      setPhotoError('Add at least one property photo using a URL, device upload, or preset.');
      return;
    }

    try {
      const matchedCategory = categories.find(
        (cat) => cat.name.toLowerCase() === values.propertyType.toLowerCase()
      );
      const amenities = values.amenitiesText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      const savedCity = addCity(values.city) || values.city.trim();

      const payload = {
        title: values.title.trim(),
        propertyType: values.propertyType,
        categoryId: matchedCategory?.id || 'cat-1',
        city: savedCity,
        locality: values.locality.trim(),
        address: values.address.trim(),
        monthlyRent: Number(values.monthlyRent),
        securityDeposit: Number(values.securityDeposit),
        maintenanceCharges: Number(values.maintenanceCharges || 0),
        bedrooms: Number(values.bedrooms),
        bathrooms: Number(values.bathrooms),
        areaSqFt: Number(values.areaSqFt),
        furnishingStatus: values.furnishingStatus,
        tenantPreferences: selectedPreferences,
        availableFrom: values.availableFrom.trim(),
        availabilityStatus: values.availabilityStatus,
        parkingAvailability: values.parkingAvailability,
        waterSupply: values.waterSupply,
        electricityAvailability: values.electricityAvailability,
        amenities,
        ownerName: values.ownerName.trim(),
        ownerPhone: values.ownerPhone.trim(),
        ownerEmail: values.ownerEmail.trim(),
        images: finalPhotos,
        description: values.description.trim(),
        featured: Boolean(values.featured),
      };

      await onSave(payload);
      onClose();
    } catch (error) {
      setServerError(error.message || 'Unable to save property.');
    }
  };

  const typeOptions =
    categories.length > 0 ? categories.map((c) => c.name) : PROPERTY_TYPES;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-form-title"
    >
      <div className="glass-surface rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 animate-slide-up">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              {isEditing ? 'Edit Listing' : 'New Listing'}
            </p>
            <h2
              id="property-form-title"
              className="font-display text-xl font-bold text-[#101828] dark:text-white"
            >
              {isEditing ? 'Update Property Details' : 'Add New Rental Property'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property modal"
            className="p-2 rounded-xl border border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="prop-title" className="block text-sm font-medium">
                Property Title
              </label>
              <input
                id="prop-title"
                type="text"
                placeholder="e.g. Sunlit 2 BHK Apartment in Dharampeth"
                className="input-glass"
                {...register('title', {
                  required: 'Property title is required.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 5) || 'Title must be at least 5 characters.',
                })}
              />
              {errors.title && <p className="text-xs text-[#EF4444]">{errors.title.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-type" className="block text-sm font-medium">
                Property Type
              </label>
              <select
                id="prop-type"
                className="input-glass"
                {...register('propertyType', { required: 'Property type is required.' })}
              >
                {typeOptions.map((type) => (
                  <option key={type} value={type} className="bg-white dark:bg-[#0A0A0A]">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-city" className="block text-sm font-medium">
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
                    id="prop-city"
                    value={field.value || ''}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="Select or write city name..."
                  />
                )}
              />
              {errors.city && (
                <p className="text-xs text-[#EF4444]">{errors.city.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-locality" className="block text-sm font-medium">
                Locality
              </label>
              <input
                id="prop-locality"
                type="text"
                placeholder="e.g. Bandra West, Koramangala"
                className="input-glass"
                {...register('locality', {
                  required: 'Locality is required.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 2) || 'Locality must be at least 2 characters.',
                })}
              />
              {errors.locality && (
                <p className="text-xs text-[#EF4444]">{errors.locality.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-address" className="block text-sm font-medium">
                Full Address
              </label>
              <input
                id="prop-address"
                type="text"
                placeholder="Street, Area, City, State & PIN"
                className="input-glass"
                {...register('address', {
                  required: 'Full address is required.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 8) || 'Enter a complete address (min 8 characters).',
                })}
              />
              {errors.address && (
                <p className="text-xs text-[#EF4444]">{errors.address.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prop-rent" className="block text-sm font-medium">
                Monthly Rent (₹)
              </label>
              <input
                id="prop-rent"
                type="number"
                min={1000}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('monthlyRent', {
                  required: 'Monthly rent is required.',
                  min: { value: 1000, message: 'Minimum rent is ₹1,000.' },
                  max: { value: 10000000, message: 'Rent exceeds allowed limit.' },
                  validate: (value) => Number.isInteger(Number(value)) || 'Enter a whole amount.',
                })}
              />
              {errors.monthlyRent && (
                <p className="text-xs text-[#EF4444]">{errors.monthlyRent.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-deposit" className="block text-sm font-medium">
                Security Deposit (₹)
              </label>
              <input
                id="prop-deposit"
                type="number"
                min={0}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('securityDeposit', {
                  required: 'Security deposit is required.',
                  min: { value: 0, message: 'Deposit cannot be negative.' },
                  validate: (value) => Number.isInteger(Number(value)) || 'Enter a whole amount.',
                })}
              />
              {errors.securityDeposit && (
                <p className="text-xs text-[#EF4444]">{errors.securityDeposit.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-maint" className="block text-sm font-medium">
                Maintenance (₹/mo)
              </label>
              <input
                id="prop-maint"
                type="number"
                min={0}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('maintenanceCharges', {
                  min: { value: 0, message: 'Cannot be negative.' },
                  validate: (value) =>
                    value === '' || value === undefined || Number.isInteger(Number(value)) || 'Enter a whole amount.',
                })}
              />
              {errors.maintenanceCharges && (
                <p className="text-xs text-[#EF4444]">{errors.maintenanceCharges.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prop-beds" className="block text-sm font-medium">
                Bedrooms
              </label>
              <input
                id="prop-beds"
                type="number"
                min={0}
                max={20}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('bedrooms', {
                  required: 'Bedrooms required.',
                  min: { value: 0, message: 'Min 0.' },
                  max: { value: 20, message: 'Max 20.' },
                  validate: (value) => Number.isInteger(Number(value)) || 'Whole number required.',
                })}
              />
              {errors.bedrooms && (
                <p className="text-xs text-[#EF4444]">{errors.bedrooms.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-baths" className="block text-sm font-medium">
                Bathrooms
              </label>
              <input
                id="prop-baths"
                type="number"
                min={1}
                max={20}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('bathrooms', {
                  required: 'Bathrooms required.',
                  min: { value: 1, message: 'Min 1.' },
                  max: { value: 20, message: 'Max 20.' },
                  validate: (value) => Number.isInteger(Number(value)) || 'Whole number required.',
                })}
              />
              {errors.bathrooms && (
                <p className="text-xs text-[#EF4444]">{errors.bathrooms.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-area" className="block text-sm font-medium">
                Area (sq.ft)
              </label>
              <input
                id="prop-area"
                type="number"
                min={100}
                max={100000}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('areaSqFt', {
                  required: 'Property area required.',
                  min: { value: 100, message: 'Min 100 sq.ft.' },
                  max: { value: 100000, message: 'Max 1,00,000 sq.ft.' },
                  validate: (value) => Number.isInteger(Number(value)) || 'Whole number required.',
                })}
              />
              {errors.areaSqFt && (
                <p className="text-xs text-[#EF4444]">{errors.areaSqFt.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-avail-date" className="block text-sm font-medium">
                Available From
              </label>
              <input
                id="prop-avail-date"
                type="text"
                placeholder="DD/MM/YYYY"
                className="input-glass font-mono tabular-nums"
                {...register('availableFrom', {
                  required: 'Date is required.',
                  validate: (value) => {
                    if (!isValidIndianDate(value)) {
                      return 'Use a valid DD/MM/YYYY date.';
                    }
                    const isUnchangedEdit =
                      isEditing && value.trim() === String(initialData?.availableFrom || '').trim();
                    if (!isUnchangedEdit && isPastDate(value)) {
                      return 'Available date cannot be in the past.';
                    }
                    return true;
                  },
                })}
              />
              {errors.availableFrom && (
                <p className="text-xs text-[#EF4444]">{errors.availableFrom.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prop-furnish" className="block text-sm font-medium">
                Furnishing Status
              </label>
              <select id="prop-furnish" className="input-glass" {...register('furnishingStatus')}>
                {FURNISHING_OPTIONS.map((item) => (
                  <option key={item} value={item} className="bg-white dark:bg-[#0A0A0A]">
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prop-status" className="block text-sm font-medium">
                Availability Status
              </label>
              <select id="prop-status" className="input-glass" {...register('availabilityStatus')}>
                <option value="AVAILABLE" className="bg-white dark:bg-[#0A0A0A]">
                  Available
                </option>
                <option value="RENTED" className="bg-white dark:bg-[#0A0A0A]">
                  Rented
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prop-owner-name" className="block text-sm font-medium">
                Owner Name
              </label>
              <input
                id="prop-owner-name"
                type="text"
                className="input-glass"
                {...register('ownerName', {
                  required: 'Owner name is required.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 3) || 'Enter at least 3 characters.',
                })}
              />
              {errors.ownerName && (
                <p className="text-xs text-[#EF4444]">{errors.ownerName.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prop-owner-phone" className="block text-sm font-medium">
                Owner Mobile
              </label>
              <input
                id="prop-owner-phone"
                type="tel"
                maxLength={10}
                className="input-glass font-mono tabular-nums"
                {...register('ownerPhone', {
                  required: 'Owner phone is required.',
                  validate: (value) =>
                    INDIAN_PHONE_REGEX.test(String(value || '').trim()) ||
                    'Valid 10-digit Indian mobile required.',
                })}
              />
              {errors.ownerPhone && (
                <p className="text-xs text-[#EF4444]">{errors.ownerPhone.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prop-owner-email" className="block text-sm font-medium">
                Owner Email
              </label>
              <input
                id="prop-owner-email"
                type="email"
                className="input-glass"
                {...register('ownerEmail', {
                  required: 'Owner email is required.',
                  validate: (value) =>
                    EMAIL_REGEX.test(String(value || '').trim()) || 'Enter a valid email address.',
                })}
              />
              {errors.ownerEmail && (
                <p className="text-xs text-[#EF4444]">{errors.ownerEmail.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-3 p-4 rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="block text-sm font-medium text-[#101828] dark:text-white">
                  Property Photos ({photoList.length})
                </span>
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">
                  Add photos by pasting an image URL or uploading directly from your device. The
                  first photo is used as the cover image.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-stretch">
              <div className="sm:col-span-9 relative">
                <Link2
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
                />
                <input
                  id="prop-image-url"
                  type="text"
                  value={photoUrlInput}
                  onChange={(event) => {
                    setPhotoUrlInput(event.target.value);
                    if (photoError) setPhotoError('');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      handleAddPhotoUrl();
                    }
                  }}
                  placeholder="Paste image URL (https://... or /images/properties/...)"
                  aria-label="Property photo URL"
                  className="input-glass pl-10"
                />
              </div>
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="sm:col-span-3 btn-secondary justify-center whitespace-nowrap"
              >
                <ImagePlus size={15} aria-hidden="true" />
                <span>Add URL</span>
              </button>
            </div>

            <div
              onDragOver={(event) => {
                event.preventDefault();
                setIsDraggingFiles(true);
              }}
              onDragLeave={() => setIsDraggingFiles(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDraggingFiles(false);
                handleDeviceFiles(event.dataTransfer.files);
              }}
              className={`rounded-xl border border-dashed p-4 transition-colors flex flex-col sm:flex-row items-center justify-between gap-3 ${
                isDraggingFiles
                  ? 'border-[#2563EB] bg-[#2563EB]/10'
                  : 'border-black/20 dark:border-white/20 bg-white/40 dark:bg-white/[0.02]'
              }`}
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Upload size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#101828] dark:text-white">
                    {uploadingPhotos ? 'Processing selected photos...' : 'Upload Photos from Device'}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#737373]">
                    Drag & drop or choose one or multiple JPG, PNG, WebP, or SVG files (max 15 MB
                    each).
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => handleDeviceFiles(event.target.files)}
                className="sr-only"
                id="prop-device-upload"
              />
              <button
                type="button"
                disabled={uploadingPhotos}
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary shrink-0 whitespace-nowrap disabled:opacity-60"
              >
                <Upload size={15} aria-hidden="true" />
                <span>{uploadingPhotos ? 'Uploading...' : 'Choose from Device'}</span>
              </button>
            </div>

            {photoError && <p className="text-xs text-[#EF4444]">{photoError}</p>}

            {photoList.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                {photoList.map((src, index) => (
                  <div
                    key={`${index}-${src.slice(0, 32)}`}
                    className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-white/60 dark:bg-[#0A0A0A] flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-black/5 dark:bg-white/5 overflow-hidden">
                      <PropertyImage
                        src={src}
                        alt={`Property photo ${index + 1}`}
                        fallbackTitle={`Photo ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2.5 py-2 flex items-center justify-between gap-2 text-[11px] border-t border-black/10 dark:border-white/10">
                      {index === 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                          <Star size={12} className="fill-current" />
                          Cover Photo
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMakePrimary(index)}
                          className="inline-flex items-center gap-1 font-medium text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#2563EB] dark:hover:text-[#60A5FA] cursor-pointer"
                        >
                          <ArrowUp size={12} />
                          Set Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        aria-label={`Remove photo ${index + 1}`}
                        className="p-1 text-[#EF4444] hover:bg-red-500/10 rounded cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-medium text-[#6B7280] dark:text-[#737373]">
                Quick Sample Presets (click to add):
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_IMAGES.map((preset) => {
                  const alreadyAdded = photoList.includes(preset.url);
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => handleAddPreset(preset.url)}
                      className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer transition-colors ${
                        alreadyAdded
                          ? 'border-[#2563EB] text-[#2563EB] dark:text-[#60A5FA] bg-[#2563EB]/10'
                          : 'border-black/10 dark:border-white/10 hover:border-[#2563EB]'
                      }`}
                    >
                      {alreadyAdded ? `Added: ${preset.label}` : `+ ${preset.label}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prop-amenities" className="block text-sm font-medium">
              Amenities (comma separated)
            </label>
            <input
              id="prop-amenities"
              type="text"
              className="input-glass"
              {...register('amenitiesText')}
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium">Tenant Preferences</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {RENTAL_PREFERENCES.map((pref) => {
                const checked = selectedPreferences.includes(pref);
                return (
                  <label
                    key={pref}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePreference(pref)}
                    />
                    <span>{pref}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prop-desc" className="block text-sm font-medium">
              Description
            </label>
            <textarea
              id="prop-desc"
              rows={3}
              className="input-glass py-3"
              {...register('description', {
                required: 'Property description is required.',
                validate: (value) =>
                  hasMinTrimmedLength(value, 20) || 'Enter at least 20 characters.',
              })}
            />
            {errors.description && (
              <p className="text-xs text-[#EF4444]">{errors.description.message}</p>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register('featured')} />
            <span>Feature this property on the Home Page</span>
          </label>

          <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
