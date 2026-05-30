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
const getScrollParent = (node) => {
  if (node == null) return null;
  if (node.scrollHeight > node.clientHeight) {
    const overflow = window.getComputedStyle(node).overflowY;
    if (overflow === 'auto' || overflow === 'scroll') {
      return node;
    }
  }
  return getScrollParent(node.parentNode);
};

export default function CustomDropdown({ 
  options = [], 
  value, 
  onChange, 
  placeholder = 'Select...', 
  required = false,
  name = '',
  searchable = false
}) {
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const [prevScrollTop, setPrevScrollTop] = useState(0);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);
  const handleCloseRef = useRef(null);

  // Filter options dynamically based on search query
  const filteredOptions = searchable
    ? options.filter(o => o.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : options;

  // Find selected option label
  const selectedOption = options.find(o => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  const handleOpen = () => {
    const parent = getScrollParent(wrapperRef.current);
    if (parent) {
      setPrevScrollTop(parent.scrollTop);
    }
    setOpen(true);
  };

  const handleClose = () => {
    const parent = getScrollParent(wrapperRef.current);
    if (parent && parent.scrollTop > prevScrollTop) {
      parent.scrollTo({ top: prevScrollTop, behavior: 'smooth' });
      setTimeout(() => {
        setOpen(false);
      }, 250);
    } else {
      setOpen(false);
    }
  };

  // Keep callback ref fresh to avoid stale closures in event listeners
  handleCloseRef.current = handleClose;

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        if (handleCloseRef.current) handleCloseRef.current();
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, []);

  // Reset highlight and query when opening
  useEffect(() => {
    if (open) {
      if (searchable) {
        setSearchQuery('');
      }
      const idx = options.findIndex(o => o.value === value);
      setHighlightIdx(idx >= 0 ? idx : 0);
      // Scroll selected item into view
      setTimeout(() => {
        if (listRef.current) {
          const activeEl = listRef.current.querySelector('.cdd-option.cdd-selected');
          if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
        }
      }, 10);

      // Smoothly scroll dropdown wrapper fully into view
      setTimeout(() => {
        if (wrapperRef.current) {
          wrapperRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    }
  }, [open]);

  // Reset highlight when searchQuery changes
  useEffect(() => {
    if (open && searchable) {
      setHighlightIdx(filteredOptions.length > 0 ? 0 : -1);
    }
  }, [searchQuery, open, searchable]);

  const handleSelect = (opt) => {
    if (opt.disabled) return;
    onChange(opt.value);
    handleClose();
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleOpen();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightIdx(prev => {
          let next = prev + 1;
          while (next < filteredOptions.length && filteredOptions[next].disabled) next++;
          return next < filteredOptions.length ? next : prev;
        });
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightIdx(prev => {
          let next = prev - 1;
          while (next >= 0 && filteredOptions[next].disabled) next--;
          return next >= 0 ? next : prev;
        });
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightIdx >= 0 && highlightIdx < filteredOptions.length && !filteredOptions[highlightIdx].disabled) {
          handleSelect(filteredOptions[highlightIdx]);
        }
        break;
      case ' ':
        // Allow spaces inside text search inputs
        if (!searchable) {
          e.preventDefault();
          if (highlightIdx >= 0 && highlightIdx < filteredOptions.length && !filteredOptions[highlightIdx].disabled) {
            handleSelect(filteredOptions[highlightIdx]);
          }
        }
        break;
      case 'Escape':
        e.preventDefault();
        handleClose();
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
  }, [highlightIdx, open]);

  return (
    <div className="cdd-wrapper" ref={wrapperRef} onKeyDown={handleKeyDown}>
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
        onClick={() => open ? handleClose() : handleOpen()}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="cdd-trigger-label">{displayLabel}</span>
        <ChevronDown size={14} className={`cdd-chevron ${open ? 'cdd-chevron-flip' : ''}`} />
      </button>

      {/* Dropdown list */}
      {open && (
        <div className="cdd-list" ref={listRef} role="listbox">
          {searchable && (
            <div className="cdd-search-wrapper">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="cdd-search-input"
                onClick={e => e.stopPropagation()}
                autoFocus
              />
            </div>
          )}
          {filteredOptions.length === 0 ? (
            <div className="cdd-no-results">No results found</div>
          ) : (
            filteredOptions.map((opt, idx) => (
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
            ))
          )}
        </div>
      )}
    </div>
  );
}
