import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Keyboard, X } from 'lucide-react';
import { ComputedTimeSlot } from '../../types/models';
import { formatTime12Hour, timeToMinutes } from '../../utils/dateTime';

interface Props {
  label: 'Start time' | 'End time';
  value: string;
  slots: ComputedTimeSlot[];
  startTime?: string;
  cartBlockedStarts?: Set<string>;
  onChange: (value: string) => void;
  onClose: () => void;
}

function normalize24(time: string): number {
  if (!time) return 0;
  return timeToMinutes(time);
}

export const ClockTimePicker: React.FC<Props> = ({
  label,
  value,
  slots,
  startTime,
  cartBlockedStarts,
  onChange,
  onClose,
}) => {
  const reduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const initialSource = value || startTime || '';
  const initialMinutes = normalize24(initialSource);
  const initial = Number.isNaN(initialMinutes) ? 9 * 60 : initialMinutes;
  const [hour24, setHour24] = useState(initial === 1440 ? 24 : Math.floor(initial / 60));
  const [minute, setMinute] = useState(initial % 60);
  const [period, setPeriod] = useState(hour24 >= 12 && hour24 < 24 ? 'PM' : 'AM');
  const [step, setStep] = useState<'hour' | 'minute'>('hour');
  const [typed, setTyped] = useState(false);
  const [typedValue, setTypedValue] = useState(value ? formatTime12Hour(value).replace(' ', '') : '');
  const [error, setError] = useState('');

  const availableStarts = useMemo(() => new Set(slots.filter((s) => s.status === 'available').map((s) => s.startTime)), [slots]);

  const to24Hour = (hour12: number, selectedPeriod: string) => {
    if (label === 'End time' && selectedPeriod === 'AM' && hour12 === 12) return 24;
    if (selectedPeriod === 'PM') return hour12 === 12 ? 12 : hour12 + 12;
    return hour12 === 12 ? 0 : hour12;
  };
  const displayHour = hour24 === 0 || hour24 === 24 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;

  const isSelectable = (h: number, m: number) => {
    if (h === 24 && m !== 0) return false;
    const mins = h === 24 ? 1440 : h * 60 + m;
    const time = mins === 1440 ? '24:00' : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    if (m !== 0 && m !== 30) return false;
    if (label === 'End time') {
      if (!startTime) return false;
      const start = normalize24(startTime);
      if (mins <= start || mins > 1440 || (mins - start) % 30 !== 0) return false;
      for (let blockStart = start; blockStart < mins; blockStart += 30) {
        const blockTime = blockStart === 1440 ? '24:00' : `${String(Math.floor(blockStart / 60)).padStart(2, '0')}:${String(blockStart % 60).padStart(2, '0')}`;
        if (!availableStarts.has(blockTime) || cartBlockedStarts?.has(blockTime)) return false;
      }
      return true;
    }
    if (cartBlockedStarts?.has(time)) return false;
    if (label === 'Start time') return availableStarts.has(time);
    return true;
  };

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, input');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (step === 'hour') {
          const nextHour = displayHour === 12 ? 1 : displayHour + 1;
          setHour24(to24Hour(nextHour, period));
        }
        else setMinute((m) => m === 0 ? 30 : 0);
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (step === 'hour') {
          const nextHour = displayHour === 1 ? 12 : displayHour - 1;
          setHour24(to24Hour(nextHour, period));
        }
        else setMinute((m) => m === 0 ? 30 : 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, step, displayHour, period]);

  const commit = () => {
    const h = to24Hour(displayHour, period);
    const mins = h * 60 + minute;
    const time = mins === 1440 ? '24:00' : `${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    if (!isSelectable(h, minute)) {
      setError('That time is not available.');
      return;
    }
    onChange(time);
    onClose();
  };

  const dialItems = step === 'hour'
    ? Array.from({ length: 12 }, (_, i) => i === 0 ? 12 : i)
    : [0, 30];

  const getDialTimeAvailable = (n: number) => {
    if (step === 'minute') return isSelectable(hour24, n);
    const h = to24Hour(n, period);
    return [0, 30].some((candidateMinute) => isSelectable(h, candidateMinute));
  };

  const dialAngle = (n: number) => step === 'hour' ? n * 30 - 90 : n === 0 ? -90 : 90;

  const selectDial = (n: number) => {
    if (!getDialTimeAvailable(n)) return;
    if (step === 'hour') {
      setHour24(to24Hour(n, period));
      setStep('minute');
      setError('');
    } else {
      setMinute(n);
      setError('');
    }
  };

  const applyTyped = () => {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(typedValue.trim());
    if (!match) { setError('Enter time as hh:mm AM or PM.'); return; }
    let h = Number(match[1]);
    const m = Number(match[2]);
    const p = match[3].toUpperCase();
    if (h < 1 || h > 12 || (m !== 0 && m !== 30)) { setError('Use 1–12 and minutes :00 or :30.'); return; }
    const h24 = to24Hour(h, p);
    const time = h24 === 24 ? '24:00' : `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    if (!isSelectable(h24, m)) { setError('That time is not available.'); return; }
    onChange(time);
    onClose();
  };

  const selectedDialValue = step === 'hour' ? displayHour : minute;
  const selectedAngle = dialAngle(selectedDialValue);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`${label} picker`}
        className="flex w-full max-w-[360px] flex-col gap-4 overflow-visible rounded-t-2xl bg-white p-5 text-[var(--mm-text)] shadow-2xl sm:rounded-2xl"
        style={{ maxHeight: '100dvh', overflowY: 'auto' }}
        initial={reduced ? false : { y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">{label}</span>
          <button type="button" onClick={onClose} aria-label="Close time picker" className="inline-flex h-11 w-11 items-center justify-center">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-2">
          <button type="button" onClick={() => setStep('hour')} className="mm-display min-h-11 px-1 text-5xl" aria-label="Choose hour">
            {displayHour}
          </button>
          <span className="mm-display text-5xl" aria-hidden="true">:</span>
          <button type="button" onClick={() => setStep('minute')} className="mm-display min-h-11 px-1 text-5xl" aria-label="Choose minutes">
            {String(minute).padStart(2, '0')}
          </button>
          <div className="ml-2 flex flex-col overflow-hidden rounded-md border">
            {(['AM', 'PM'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPeriod(p);
                  setHour24(to24Hour(displayHour, p));
                }}
                aria-pressed={period === p}
                className={`min-h-11 px-2 text-xs font-bold ${period === p ? 'bg-[var(--mm-accent)] text-white' : ''}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {typed ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="clock-time-input" className="text-sm font-semibold">Type time</label>
            <input
              id="clock-time-input"
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              aria-describedby={error ? 'clock-error' : undefined}
              placeholder="10:30 AM"
              className="mm-input"
            />
          </div>
        ) : (
          <div
            className="relative mx-auto aspect-square w-full max-w-[280px] rounded-full bg-[var(--mm-surface-2)]"
            role="group"
            aria-label={`${step} dial`}
          >
            <motion.div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 z-[1] h-[2px] bg-[var(--mm-accent)]"
              style={{ width: '38%', transformOrigin: '0% 50%' }}
              initial={false}
              animate={{ rotate: selectedAngle }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28, duration: 0.25 }}
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 z-[3] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--mm-accent)]"
            />
            {dialItems.map((n) => {
              const angle = dialAngle(n) * Math.PI / 180;
              const left = 50 + Math.cos(angle) * 38;
              const top = 50 + Math.sin(angle) * 38;
              const selected = step === 'hour' ? displayHour === n : minute === n;
              const available = getDialTimeAvailable(n);
              return (
                <button
                  key={n}
                  type="button"
                  disabled={!available}
                  onClick={() => selectDial(n)}
                  aria-label={`${step === 'hour' ? 'Hour' : 'Minute'} ${n === 0 ? '00' : n}${available ? ', available' : ', unavailable'}`}
                  aria-pressed={selected}
                  className={`clock-dial__number absolute z-[2] inline-flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-sm font-bold transition-[background-color,color,transform] duration-200 ${
                    selected
                      ? 'z-[4] scale-110 bg-[var(--mm-accent)] text-white'
                      : available
                        ? 'bg-white text-[var(--mm-text)] hover:bg-white/80'
                        : 'cursor-not-allowed bg-transparent text-gray-400 opacity-60'
                  }`}
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  {n === 0 ? '00' : n}
                </button>
              );
            })}
          </div>
        )}

        {error && <p id="clock-error" role="alert" className="text-sm font-medium text-red-700">{error}</p>}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTyped((v) => !v)}
            className="inline-flex min-h-11 items-center gap-2 px-1 text-sm font-semibold"
            aria-label="Switch to typed time entry"
          >
            <Keyboard className="h-5 w-5" />
            Keyboard
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="mm-btn mm-btn-ghost mm-btn-sm">Cancel</button>
            <button type="button" onClick={typed ? applyTyped : commit} className="mm-btn mm-btn-primary mm-btn-sm">OK</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
