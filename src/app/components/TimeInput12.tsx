import { useRef, KeyboardEvent } from 'react';

interface TimeInput12Props {
  value: string;          // always "HH:MM" 24-hr internally
  onChange: (value: string) => void;
  className?: string;
  autoFocus?: boolean;
  compact?: boolean;
}

function to12(h24: number): { hour: number; ampm: 'AM' | 'PM' } {
  return { hour: h24 % 12 || 12, ampm: h24 < 12 ? 'AM' : 'PM' };
}

function to24(hour12: number, ampm: 'AM' | 'PM'): number {
  if (ampm === 'AM') return hour12 === 12 ? 0 : hour12;
  return hour12 === 12 ? 12 : hour12 + 12;
}

export function TimeInput12({ value, onChange, className = '', autoFocus = false, compact = false }: TimeInput12Props) {
  const parts = (value || '07:00').split(':');
  const h24   = parseInt(parts[0] || '7', 10);
  const mStr  = (parts[1] || '00').padStart(2, '0');
  const { hour, ampm } = to12(h24);

  const hourRef   = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);

  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

  const emit = (h12: number, m: string, ap: 'AM' | 'PM') => {
    const h = to24(h12, ap);
    onChange(`${String(h).padStart(2, '0')}:${m.padStart(2, '0')}`);
  };

  const onHourChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') { emit(12, mStr, ampm); return; }
    const n = clamp(parseInt(digits, 10), 1, 12);
    emit(n, mStr, ampm);
    if (digits.length >= 2) { minuteRef.current?.focus(); minuteRef.current?.select(); }
  };

  const onHourKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp')   { e.preventDefault(); emit(hour % 12 + 1 || 12, mStr, ampm); }
    if (e.key === 'ArrowDown') { e.preventDefault(); emit((hour - 2 + 12) % 12 + 1, mStr, ampm); }
    if (e.key === ':' || e.key === 'Tab' || e.key === 'ArrowRight') {
      e.preventDefault(); minuteRef.current?.focus(); minuteRef.current?.select();
    }
  };

  const onMinuteChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') { emit(hour, '00', ampm); return; }
    emit(hour, clamp(parseInt(digits, 10), 0, 59).toString(), ampm);
  };

  const onMinuteKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp')   { e.preventDefault(); emit(hour, clamp(parseInt(mStr) + 1, 0, 59).toString(), ampm); }
    if (e.key === 'ArrowDown') { e.preventDefault(); emit(hour, clamp(parseInt(mStr) - 1, 0, 59).toString(), ampm); }
    if ((e.key === 'Backspace' || e.key === 'ArrowLeft') && (e.target as HTMLInputElement).selectionStart === 0) {
      e.preventDefault(); hourRef.current?.focus(); hourRef.current?.select();
    }
  };

  const toggleAmpm = () => emit(hour, mStr, ampm === 'AM' ? 'PM' : 'AM');

  const inputBase = `bg-transparent border-none outline-none font-mono text-center text-sm w-8
    [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none
    [&::-webkit-inner-spin-button]:appearance-none select-text text-slate-900`;

  return (
    <div className={`flex items-center gap-0.5 ${compact ? 'px-2 py-2' : 'px-3 py-2.5'} rounded-lg bg-white border border-slate-200 focus-within:ring-2 focus-within:ring-[#00548B]/40 focus-within:border-[#00548B]/40 transition-shadow ${className}`}>
      <input
        ref={hourRef}
        type="number"
        min={1} max={12}
        inputMode="numeric"
        value={hour}
        onChange={e => onHourChange(e.target.value)}
        onKeyDown={onHourKey}
        onFocus={e => e.target.select()}
        className={inputBase}
        autoFocus={autoFocus}
        aria-label="Hours"
      />
      <span className="text-slate-600 text-sm">:</span>
      <input
        ref={minuteRef}
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={mStr}
        onChange={e => onMinuteChange(e.target.value)}
        onKeyDown={onMinuteKey}
        onFocus={e => e.target.select()}
        className={inputBase}
        aria-label="Minutes"
      />
      <button
        type="button"
        onClick={toggleAmpm}
        className={`ml-1 flex items-center justify-center text-xs font-semibold rounded transition-colors ${compact ? 'w-8 h-8 min-w-0' : 'min-w-[44px] min-h-[44px]'}`}
        style={{ background: '#f1f5f9', color: '#1b3950' }}
        aria-label="Toggle AM/PM"
      >
        {ampm}
      </button>
    </div>
  );
}
