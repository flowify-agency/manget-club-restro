'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Custom dropdown to replace native <select> with dark themed UI.
 * 
 * Props:
 *  - options: [{ value, label, disabled? }]
 *  - value: currently selected value
 *  - onChange: (value) => void
 *  - placeholder: string
 *  - required: boolean
 *  - name: string (for form)
 */
export default function CustomDropdown({ 
  options = [], 
  value, 
  onChange, 
  placeholder = 'Select...', 
  required = false,
  name = ''
}) {
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);

  // Find selected option label
  const selectedOption = options.find(o => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, []);

  // Reset highlight when opening
  useEffect(() => {
    if (open) {
      const idx = options.findIndex(o => o.value === value);
      setHighlightIdx(idx >= 0 ? idx : 0);
      // Scroll selected item into view
      setTimeout(() => {
        if (listRef.current) {
          const activeEl = listRef.current.querySelector('.cdd-option.cdd-selected');
          if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
        }
      }, 10);
    }
  }, [open]);

  const handleSelect = (opt) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightIdx(prev => {
          let next = prev + 1;
          while (next < options.length && options[next].disabled) next++;
          return next < options.length ? next : prev;
        });
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightIdx(prev => {
          let next = prev - 1;
          while (next >= 0 && options[next].disabled) next--;
          return next >= 0 ? next : prev;
        });
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (highlightIdx >= 0 && highlightIdx < options.length && !options[highlightIdx].disabled) {
          handleSelect(options[highlightIdx]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        break;
    }
  };

  // Scroll highlighted item into view
  useEffect(() => {
    if (open && listRef.current && highlightIdx >= 0) {
      const items = listRef.current.querySelectorAll('.cdd-option');
      if (items[highlightIdx]) {
        items[highlightIdx].scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightIdx]);

  return (
    <div className="cdd-wrapper" ref={wrapperRef}>
      {/* Hidden native select for form validation */}
      {required && (
        <select
          tabIndex={-1}
          value={value || ''}
          required={required}
          name={name}
          onChange={() => {}}
          style={{ 
            position: 'absolute', 
            opacity: 0, 
            width: '100%', 
            height: '100%', 
            pointerEvents: 'none',
            top: 0,
            left: 0
          }}
        >
          <option value="" disabled></option>
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}

      {/* Custom trigger */}
      <button
        type="button"
        className={`cdd-trigger ${open ? 'cdd-open' : ''} ${!selectedOption ? 'cdd-placeholder' : ''}`}
        onClick={() => setOpen(!open)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="cdd-trigger-label">{displayLabel}</span>
        <ChevronDown size={14} className={`cdd-chevron ${open ? 'cdd-chevron-flip' : ''}`} />
      </button>

      {/* Dropdown list */}
      {open && (
        <div className="cdd-list" ref={listRef} role="listbox">
          {options.map((opt, idx) => (
            <div
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={[
                'cdd-option',
                opt.value === value ? 'cdd-selected' : '',
                opt.disabled ? 'cdd-disabled' : '',
                idx === highlightIdx ? 'cdd-highlight' : ''
              ].filter(Boolean).join(' ')}
              onClick={() => handleSelect(opt)}
              onMouseEnter={() => !opt.disabled && setHighlightIdx(idx)}
            >
              <span className="cdd-option-label">{opt.label}</span>
              {opt.value === value && <Check size={12} className="cdd-check" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
