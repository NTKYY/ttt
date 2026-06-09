import React, { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Searchable Dropdown Component
 * @param {Array} options - [{ value, label, searchText? }]
 * @param {string} value - Currently selected value
 * @param {function} onChange - Called with selected value
 * @param {string} placeholder - Placeholder text
 * @param {string} emptyText - Text when no options match
 */
export default function SearchableDropdown({ 
  options = [], 
  value, 
  onChange, 
  placeholder = 'พิมพ์เพื่อค้นหา...', 
  emptyText = 'ไม่พบรายการ',
  style = {},
}) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const selectedOption = options.find(o => o.value === value);
  const displayText = selectedOption ? selectedOption.label : '';

  const filteredOptions = options.filter(o => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    return (
      o.label.toLowerCase().includes(s) ||
      (o.searchText && o.searchText.toLowerCase().includes(s)) ||
      o.value.toLowerCase().includes(s)
    );
  });

  const handleSelect = useCallback((optValue) => {
    onChange(optValue);
    setSearch('');
    setIsOpen(false);
    setHighlightIdx(-1);
  }, [onChange]);

  const handleInputChange = (e) => {
    setSearch(e.target.value);
    setIsOpen(true);
    setHighlightIdx(-1);
  };

  const handleFocus = () => {
    setIsOpen(true);
    setSearch('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx(prev => Math.min(prev + 1, filteredOptions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightIdx >= 0 && highlightIdx < filteredOptions.length) {
        handleSelect(filteredOptions[highlightIdx].value);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSearch('');
    }
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightIdx >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[highlightIdx]) {
        items[highlightIdx].scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightIdx]);

  return (
    <div className="searchable-dropdown" ref={containerRef} style={style}>
      <input
        ref={inputRef}
        className="searchable-dropdown-input"
        value={isOpen ? search : displayText}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={value ? displayText : placeholder}
        autoComplete="off"
      />
      {isOpen && (
        <div className="searchable-dropdown-list" ref={listRef}>
          {filteredOptions.length === 0 ? (
            <div style={{ padding: '12px', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>
              {emptyText}
            </div>
          ) : (
            filteredOptions.map((opt, idx) => (
              <div
                key={opt.value}
                className={`searchable-dropdown-item ${opt.value === value ? 'selected' : ''}`}
                style={idx === highlightIdx ? { background: 'var(--surface)' } : undefined}
                onClick={() => handleSelect(opt.value)}
                onMouseEnter={() => setHighlightIdx(idx)}
              >
                {opt.renderLabel ? opt.renderLabel() : (
                  <>
                    {opt.code && <span className="code">[{opt.code}]</span>}
                    {opt.label}
                  </>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
