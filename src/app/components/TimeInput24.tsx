import { useRef, KeyboardEvent } from 'react';

interface TimeInput24Props {
  value: string;          // always "HH:MM" 24-hr
  onChange: (value: string) => void;
  className?: string;
  autoFocus?: boolean;
  variant?: 'default' | 'dark';  // 'dark' = white text on coloured bg (LiveStatusBar)
}

/**
 * A locale-independent 24-hour time picker.
 * Renders two number spinners (HH | MM) in a single styled container.
 * Replaces <input type="time"> everywhere so the display is never
 * converted to AM/PM by the browser's locale settings.
 */
export function TimeInput24({
  value,
  onChange,
  className = '',
  autoFocus = false,
  variant = 'default',
}: TimeInput24Props) {
  const parts = (value || '00:00').split(':');
  const hStr  = (parts[0] || '00').padStart(2, '0');
  const mStr  = (parts[1] || '00').padStart(2, '0');

  const hourRef   = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);

  // ── helpers ──────────────────────────────────────────────────────────────
  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, n));

  const emit = (h: string, m: string) =>
    onChange(`${h.padStart(2, '0')}:${m.padStart(2, '0')}`);

  // ── hour handlers ─────────────────────────────────────────────────────
  const onHourChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') { emit('00', mStr); return; }
    const n = clamp(parseInt(digits, 10), 0, 23);
    emit(n.toString(), mStr);
    // auto-jump to minutes once two digits typed
    if (digits.length >= 2) {
      minuteRef.current?.focus();
      minuteRef.current?.select();
    }
  };

  const onHourKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp')   { e.preventDefault(); emit(clamp(parseInt(hStr) + 1, 0, 23).toString(), mStr); }
    if (e.key === 'ArrowDown') { e.preventDefault(); emit(clamp(parseInt(hStr) - 1, 0, 23).toString(), mStr); }
    if (e.key === ':' || e.key === 'Tab' || e.key === 'ArrowRight') {
      e.preventDefault();
      minuteRef.current?.focus();
      minuteRef.current?.select();
    }
  };

  // ── minute handlers ───────────────────────────────────────────────────
  const onMinuteChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') { emit(hStr, '00'); return; }
    const n = clamp(parseInt(digits, 10), 0, 59);
    emit(hStr, n.toString());
  };

  const onMinuteKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp')   { e.preventDefault(); emit(hStr, clamp(parseInt(mStr) + 1, 0, 59).toString()); }
    if (e.key === 'ArrowDown') { e.preventDefault(); emit(hStr, clamp(parseInt(mStr) - 1, 0, 59).toString()); }
    if ((e.key === 'Backspace' || e.key === 'ArrowLeft') && (e.target as HTMLInputElement).selectionStart === 0) {
      e.preventDefault();
      hourRef.current?.focus();
      hourRef.current?.select();
    }
  };

  // ── styles ────────────────────────────────────────────────────────────
  const isDark = variant === 'dark';

  const wrapBase = isDark
    ? 'flex items-center gap-0.5 px-2 py-1 rounded bg-white/90 focus-within:ring-2 focus-within:ring-white/50'
    : 'flex items-center gap-0.5 px-3 py-2.5 rounded-lg bg-white border border-slate-200 focus-within:ring-2 focus-within:ring-[#00548B]/40 focus-within:border-[#00548B]/40 transition-shadow';

  const inputBase = `bg-transparent border-none outline-none tabular-nums text-center
    [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none
    [&::-webkit-inner-spin-button]:appearance-none select-text`;

  const inputColor = isDark
    ? 'text-slate-900 text-xs w-7'
    : 'text-slate-900 text-sm w-8';

  const sepColor = isDark ? 'text-slate-400 text-xs' : 'text-slate-400 text-sm';

  return (
    <div className={`${wrapBase} ${className}`}>
      <input
        ref={hourRef}
        type="number"
        min={0}
        max={23}
        inputMode="numeric"
        value={parseInt(hStr, 10)}
        onChange={e => onHourChange(e.target.value)}
        onKeyDown={onHourKey}
        onFocus={e => e.target.select()}
        className={`${inputBase} ${inputColor}`}
        autoFocus={autoFocus}
        aria-label="Hours"
      />
      <span className={sepColor}>:</span>
      <input
        ref={minuteRef}
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={mStr}
        onChange={e => onMinuteChange(e.target.value)}
        onKeyDown={onMinuteKey}
        onFocus={e => e.target.select()}
        className={`${inputBase} ${inputColor}`}
        aria-label="Minutes"
      />
    </div>
  );
}
