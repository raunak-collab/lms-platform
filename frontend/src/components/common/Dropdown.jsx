import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export default function Dropdown({
  label,
  value = '',
  onChange,
  options = [],
  placeholder = 'Select an option',
  disabled = false,
  required = false,
  error = '',
  hint = '',
  className = '',
  containerClassName = '',
  id,
  name,
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const listboxId = `${selectId}-listbox`;

  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Normalize string and object options.
  const normalizedOptions = useMemo(() => {
    return options
      .map((option, index) => {
        if (typeof option === 'string' || typeof option === 'number') {
          return {
            value: String(option),
            label: String(option),
            key: `${String(option)}-${index}`,
            disabled: false,
          };
        }

        if (!option || typeof option !== 'object') return null;

        const optionValue =
          option.value ?? option.name ?? option.id ?? option.title;

        const optionLabel =
          option.label ??
          option.name ??
          option.title ??
          option.value ??
          option.id;

        if (optionValue == null || optionLabel == null) return null;

        return {
          value: String(optionValue),
          label: String(optionLabel),
          key: `${String(option.id ?? optionValue)}-${index}`,
          disabled: Boolean(option.disabled),
        };
      })
      .filter(Boolean);
  }, [options]);

  const selectedOption = normalizedOptions.find(
    (option) => option.value === String(value ?? '')
  );

  const selectedIndex = normalizedOptions.findIndex(
    (option) => option.value === String(value ?? '')
  );

  const enabledIndexes = normalizedOptions
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index !== -1);

  const closeDropdown = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const openDropdown = () => {
    if (disabled) return;

    const initialIndex =
      selectedIndex >= 0 && !normalizedOptions[selectedIndex]?.disabled
        ? selectedIndex
        : enabledIndexes[0] ?? -1;

    setActiveIndex(initialIndex);
    setOpen(true);
  };

  const selectOption = (option) => {
    if (!option || option.disabled) return;

    onChange?.(option.value);
    closeDropdown();
    triggerRef.current?.focus();
  };

  // Close when clicking outside.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        closeDropdown();
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
    };
  }, []);

  // Keep keyboard-focused option visible.
  useEffect(() => {
    if (open && activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [activeIndex, open]);

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (!open) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        openDropdown();
      }

      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();

        const currentPosition = enabledIndexes.indexOf(activeIndex);
        const nextPosition = (currentPosition + 1) % enabledIndexes.length;

        setActiveIndex(enabledIndexes[nextPosition]);
        break;
      }

      case 'ArrowUp': {
        event.preventDefault();

        const currentPosition = enabledIndexes.indexOf(activeIndex);
        const previousPosition =
          currentPosition <= 0
            ? enabledIndexes.length - 1
            : currentPosition - 1;

        setActiveIndex(enabledIndexes[previousPosition]);
        break;
      }

      case 'Home':
        event.preventDefault();
        setActiveIndex(enabledIndexes[0] ?? -1);
        break;

      case 'End':
        event.preventDefault();
        setActiveIndex(enabledIndexes.at(-1) ?? -1);
        break;

      case 'Enter':
      case ' ':
        event.preventDefault();
        selectOption(normalizedOptions[activeIndex]);
        break;

      case 'Escape':
        event.preventDefault();
        closeDropdown();
        triggerRef.current?.focus();
        break;

      case 'Tab':
        closeDropdown();
        break;

      default:
        break;
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full ${containerClassName}`}
    >
      {label && (
        <label
          htmlFor={selectId}
          className="mb-2 block text-xs font-semibold tracking-wide text-(--text-secondary)"
        >
          {label}
          {required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>
      )}

      <input
        type="hidden"
        name={name}
        value={value ?? ''}
        required={required}
        disabled={disabled}
      />

      {/* Dropdown trigger */}
      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        aria-invalid={Boolean(error)}
        onClick={() => (open ? closeDropdown() : openDropdown())}
        onKeyDown={handleKeyDown}
        className={`
          group flex min-h-11.5 w-full items-center justify-between gap-3
          rounded-xl border bg-(--surface) px-3.5 py-2.5 text-left
          outline-none transition-all duration-200
          ${open
            ? 'border-(--primary) ring-4 ring-(--primary)/10'
            : error
              ? 'border-red-500'
              : 'border-(--border) hover:border-(--primary)/50'
          }
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          ${className}
        `}
      >
        <span
          className={`min-w-0 flex-1 truncate text-sm ${
            selectedOption
              ? 'font-medium text-(--text-primary)'
              : 'text-(--text-muted)'
          }`}
        >
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={17}
          className={`shrink-0 text-(--text-muted) transition-transform duration-300 ${
            open ? 'rotate-180 text-(--primary)' : ''
          }`}
        />
      </button>

      {/* Animated dropdown menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -7, scale: 0.98 }}
            animate={{ opacity: 1, y: 5, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.98 }}
            transition={{
              duration: 0.16,
              ease: 'easeOut',
            }}
            className="absolute left-0 right-0 top-full z-[80] origin-top overflow-hidden rounded-xl border border-(--border) bg-(--surface) shadow-xl"
          >
            <div
              id={listboxId}
              role="listbox"
              aria-labelledby={label ? selectId : undefined}
              className="max-h-60 overflow-y-auto p-1.5"
            >
              {normalizedOptions.length > 0 ? (
                normalizedOptions.map((option, index) => {
                  const isSelected = option.value === String(value ?? '');
                  const isActive = activeIndex === index;

                  return (
                    <button
                      key={option.key}
                      ref={(element) => {
                        optionRefs.current[index] = element;
                      }}
                      id={`${listboxId}-option-${index}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => {
                        if (!option.disabled) setActiveIndex(index);
                      }}
                      onClick={() => selectOption(option)}
                      className={`
                        flex w-full items-center justify-between gap-3
                        rounded-lg px-3 py-2.5 text-left text-sm
                        transition-colors duration-150
                        ${option.disabled
                          ? 'cursor-not-allowed opacity-40'
                          : isSelected
                            ? 'bg-(--primary)/10 font-semibold text-(--primary)'
                            : isActive
                              ? 'bg-(--surface-muted) text-(--text-primary)'
                              : 'text-(--text-secondary) hover:bg-(--surface-muted) hover:text-(--text-primary)'
                        }
                      `}
                    >
                      <span className="min-w-0 truncate">
                        {option.label}
                      </span>

                      {isSelected && (
                        <Check
                          size={16}
                          className="shrink-0 text-(--primary)"
                        />
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="px-3 py-6 text-center text-xs text-(--text-muted)">
                  No options available
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500">
          {error}
        </p>
      )}

      {!error && hint && (
        <p className="mt-1.5 text-xs text-(--text-muted)">
          {hint}
        </p>
      )}
    </div>
  );
}
