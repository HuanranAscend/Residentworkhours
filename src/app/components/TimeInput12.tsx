import { useState, useRef, useEffect, useCallback } from 'react';
import { Clock } from 'lucide-react';

interface TimeInput12Props {
  value: string;           // "HH:MM" 24-hr internally
  onChange: (value: string) => void;
  className?: string;
  label?: string;
  placeholder?: string;
  timeInterval?: number;   // minutes between dropdown options, default 30
  autoFocus?: boolean;
  compact?: boolean;
}

function to12Display(val: string): string {
  if (!val) return '';
  const [hStr, mStr] = val.split(':');
  const h24 = parseInt(hStr, 10);
  const m = (mStr ?? '00').padStart(2, '0');
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

// Accepts flexible typed input: "1", "130", "1:30", "1:30pm", "13:30", "1330"
function parseTypedTime(raw: string): string | null {
  const s = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!s) return null;

  // Detect AM/PM suffix
  let ampm: 'AM' | 'PM' | null = null;
  let digits = s;
  if (s.endsWith('AM') || s.endsWith('A')) { ampm = 'AM'; digits = s.replace(/(AM?$)/, ''); }
  else if (s.endsWith('PM') || s.endsWith('P')) { ampm = 'PM'; digits = s.replace(/(PM?$)/, ''); }

  // Strip colon
  const clean = digits.replace(':', '');
  if (!/^\d{1,4}$/.test(clean)) return null;

  let h: number, m: number;

  if (clean.length <= 2) {
    h = parseInt(clean, 10);
    m = 0;
  } else if (clean.length === 3) {
    h = parseInt(clean[0], 10);
    m = parseInt(clean.slice(1), 10);
  } else {
    h = parseInt(clean.slice(0, 2), 10);
    m = parseInt(clean.slice(2), 10);
  }

  if (m < 0 || m > 59) return null;

  if (ampm === 'PM') {
    if (h < 1 || h > 12) return null;
    h = h === 12 ? 12 : h + 12;
  } else if (ampm === 'AM') {
    if (h < 1 || h > 12) return null;
    h = h === 12 ? 0 : h;
  } else {
    // No AM/PM — treat > 12 as 24-hr, ≤ 12 as AM
    if (h > 23) return null;
  }

  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function generateOptions(intervalMin: number): string[] {
  const options: string[] = [];
  for (let t = 0; t < 24 * 60; t += intervalMin) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    options.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return options;
}

export function TimeInput12({
  value,
  onChange,
  className = '',
  label,
  placeholder = 'Select time',
  timeInterval = 30,
  autoFocus = false,
}: TimeInput12Props) {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const options = generateOptions(timeInterval);

  const displayValue = value ? to12Display(value) : '';

  const handleFocus = () => {
    setIsFocused(true);
    setInputText(displayValue);
    setOpen(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setOpen(false);
    const parsed = parseTypedTime(inputText);
    if (parsed) onChange(parsed);
    // else leave value unchanged (input will revert to displayValue on next render)
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const parsed = parseTypedTime(inputText);
      if (parsed) { onChange(parsed); setOpen(false); inputRef.current?.blur(); }
    }
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const select = useCallback((opt: string) => {
    onChange(opt);
    setInputText(to12Display(opt));
    setOpen(false);
    inputRef.current?.blur();
  }, [onChange]);

  // Scroll selected item into view when dropdown opens
  useEffect(() => {
    if (!open || !listRef.current) return;
    const selected = listRef.current.querySelector('[data-selected="true"]') as HTMLElement | null;
    if (selected) selected.scrollIntoView({ block: 'center' });
  }, [open]);

  return (
    <div className={`relative ${className}`}>
      {label && (
        <p className="text-sm mb-1.5" style={{ color: '#6b7280', fontWeight: 500 }}>{label}</p>
      )}

      {/* Trigger / editable field */}
      <div
        className={`flex items-center px-3 py-2.5 rounded-lg bg-white border transition-all ${
          open || isFocused
            ? 'border-[#00548B] ring-2 ring-[#00548B]/30'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          value={isFocused ? inputText : displayValue}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="flex-1 min-w-0 bg-transparent border-none outline-none text-sm text-slate-900 placeholder-slate-400 tabular-nums"
          aria-haspopup="listbox"
          aria-expanded={open}
          autoComplete="off"
        />
        <Clock className="w-4 h-4 shrink-0 text-slate-400 ml-2 pointer-events-none" />
      </div>

      {/* Dropdown list */}
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-lg border border-slate-100 overflow-y-auto"
          style={{ maxHeight: 220 }}
        >
          {options.map(opt => {
            const isSelected = opt === value;
            return (
              <li
                key={opt}
                role="option"
                aria-selected={isSelected}
                data-selected={isSelected}
                onMouseDown={e => { e.preventDefault(); select(opt); }}
                className={`px-4 py-3 text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#e8f2fa] text-[#00548B] font-medium'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {to12Display(opt)}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
