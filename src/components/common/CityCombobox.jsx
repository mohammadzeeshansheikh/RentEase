import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { useCities } from '../../context/CityContext.jsx';
import { formatCityName, isValidCityName } from '../../utils/formatters.js';

export default function CityCombobox({
  id,
  value = '',
  onChange,
  onBlur,
  placeholder = 'Select or type a city...',
  hasLeadingIcon = false,
  allowEmpty = false,
  emptyLabel = 'All Cities & Villages',
  className = '',
  disabled = false,
}) {
  const { cities, majorCities, nagpurLocations, customCities, addCity } = useCities();
  const [isOpen, setIsOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsFiltering(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const searchTerm = isFiltering ? String(value || '').trim().toLowerCase() : '';

  const filteredGroups = useMemo(() => {
    const filterList = (list) =>
      searchTerm ? list.filter((item) => item.toLowerCase().includes(searchTerm)) : list;

    return {
      custom: filterList(customCities),
      major: filterList(majorCities),
      nagpur: filterList(nagpurLocations),
    };
  }, [customCities, majorCities, nagpurLocations, searchTerm]);

  const trimmedFormatted = formatCityName(value);
  const hasExactMatch = useMemo(() => {
    if (!trimmedFormatted) return false;
    const lower = trimmedFormatted.toLowerCase();
    return cities.some((city) => city.toLowerCase() === lower);
  }, [cities, trimmedFormatted]);

  const canAddNewCity = isValidCityName(trimmedFormatted) && !hasExactMatch;

  const flatOptions = useMemo(() => {
    const options = [];
    if (allowEmpty && !searchTerm) {
      options.push({ type: 'empty', value: '', label: emptyLabel });
    }
    if (canAddNewCity) {
      options.push({ type: 'add', value: trimmedFormatted, label: `Add "${trimmedFormatted}"` });
    }
    for (const city of filteredGroups.custom) {
      options.push({ type: 'city', value: city, label: city });
    }
    for (const city of filteredGroups.major) {
      options.push({ type: 'city', value: city, label: city });
    }
    for (const city of filteredGroups.nagpur) {
      options.push({ type: 'city', value: city, label: city });
    }
    return options;
  }, [allowEmpty, emptyLabel, searchTerm, canAddNewCity, trimmedFormatted, filteredGroups]);

  const selectOption = (option) => {
    if (!option) return;
    let nextValue = option.value;
    if (option.type === 'add') {
      nextValue = addCity(option.value) || option.value;
    }
    if (onChange) onChange(nextValue);
    setIsOpen(false);
    setIsFiltering(false);
    setHighlightedIndex(-1);
  };

  const handleInputChange = (event) => {
    if (onChange) onChange(event.target.value);
    setIsFiltering(true);
    setIsOpen(true);
    setHighlightedIndex(0);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else if (flatOptions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % flatOptions.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (isOpen && flatOptions.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? flatOptions.length - 1 : prev - 1));
      }
    } else if (event.key === 'Enter' && isOpen) {
      if (highlightedIndex >= 0 && flatOptions[highlightedIndex]) {
        event.preventDefault();
        selectOption(flatOptions[highlightedIndex]);
      } else if (canAddNewCity) {
        event.preventDefault();
        selectOption({ type: 'add', value: trimmedFormatted });
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setIsFiltering(false);
      setHighlightedIndex(-1);
    }
  };

  const currentLower = String(value || '').trim().toLowerCase();

  let optionCursor = allowEmpty && !searchTerm ? 1 : 0;
  if (canAddNewCity) optionCursor += 1;
  const customStart = optionCursor;
  const majorStart = customStart + filteredGroups.custom.length;
  const nagpurStart = majorStart + filteredGroups.major.length;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-autocomplete="list"
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => {
          setIsOpen(true);
          setIsFiltering(false);
        }}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          if (onBlur) onBlur(event);
        }}
        className={`input-glass ${hasLeadingIcon ? 'pl-10' : ''} pr-10`}
      />

      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label="Toggle city dropdown"
        onClick={() => {
          const next = !isOpen;
          setIsOpen(next);
          setIsFiltering(false);
          if (next) inputRef.current?.focus();
        }}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#6B7280] dark:text-[#737373] hover:text-[#111827] dark:hover:text-white cursor-pointer"
      >
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-40 left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0A0A0A] shadow-xl py-1.5 text-sm"
        >
          {allowEmpty && !searchTerm && (
            <button
              type="button"
              role="option"
              aria-selected={!currentLower}
              onMouseDown={(e) => {
                e.preventDefault();
                selectOption({ type: 'empty', value: '', label: emptyLabel });
              }}
              className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                highlightedIndex === 0 || !currentLower
                  ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'text-[#111827] dark:text-white hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span>{emptyLabel}</span>
              {!currentLower && <Check size={14} />}
            </button>
          )}

          {canAddNewCity && (
            <button
              type="button"
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                selectOption({ type: 'add', value: trimmedFormatted });
              }}
              className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2 font-medium border-b border-black/10 dark:border-white/10 cursor-pointer transition-colors ${
                highlightedIndex === (allowEmpty && !searchTerm ? 1 : 0)
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#2563EB] dark:text-[#60A5FA] bg-[#2563EB]/5 hover:bg-[#2563EB]/15'
              }`}
            >
              <Plus size={15} className="shrink-0" />
              <span>Add &ldquo;{trimmedFormatted}&rdquo; to dropdown</span>
            </button>
          )}

          {filteredGroups.custom.length > 0 && (
            <div>
              <p className="px-3.5 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                Added Cities ({filteredGroups.custom.length})
              </p>
              {filteredGroups.custom.map((city, idx) => {
                const flatIdx = customStart + idx;
                const isSelected = city.toLowerCase() === currentLower;
                return (
                  <button
                    key={`custom-${city}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectOption({ type: 'city', value: city });
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      highlightedIndex === flatIdx || isSelected
                        ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA] font-medium'
                        : 'text-[#111827] dark:text-white hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{city}</span>
                    {isSelected && <Check size={14} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {filteredGroups.major.length > 0 && (
            <div>
              <p className="px-3.5 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#737373]">
                Major Indian Cities
              </p>
              {filteredGroups.major.map((city, idx) => {
                const flatIdx = majorStart + idx;
                const isSelected = city.toLowerCase() === currentLower;
                return (
                  <button
                    key={`major-${city}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectOption({ type: 'city', value: city });
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      highlightedIndex === flatIdx || isSelected
                        ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA] font-medium'
                        : 'text-[#111827] dark:text-white hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{city}</span>
                    {isSelected && <Check size={14} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {filteredGroups.nagpur.length > 0 && (
            <div>
              <p className="px-3.5 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#737373]">
                Nagpur Region (30 Cities &amp; Villages)
              </p>
              {filteredGroups.nagpur.map((place, idx) => {
                const flatIdx = nagpurStart + idx;
                const isSelected = place.toLowerCase() === currentLower;
                return (
                  <button
                    key={`nagpur-${place}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectOption({ type: 'city', value: place });
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      highlightedIndex === flatIdx || isSelected
                        ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA] font-medium'
                        : 'text-[#111827] dark:text-white hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{place}</span>
                    {isSelected && <Check size={14} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {flatOptions.length === 0 && (
            <p className="px-3.5 py-3 text-xs text-[#6B7280] dark:text-[#737373]">
              Type at least 2 letters to add a new city or village.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
