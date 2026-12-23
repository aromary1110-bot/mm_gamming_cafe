import React from 'react';
import { AppSettings, Booking } from '../../types/models';
import { formatReadableDate, formatTimeRange12Hour } from '../../utils/dateTime';
import { formatCurrency } from '../../utils/priceCalculator';

interface ReceiptSheetProps {
  booking: Booking;
  settings: AppSettings;
  compactWidth?: boolean;
}

export const ReceiptSheet: React.FC<ReceiptSheetProps> = ({
  booking,
  settings,
  compactWidth = false,
}) => {
  return (
    <div
      className={`print-receipt-sheet mx-auto rounded-xl border border-[var(--mm-line)] bg-[var(--mm-surface)] p-6 text-[var(--mm-text)] shadow-[var(--mm-shadow)] ${
        compactWidth ? 'max-w-md' : 'max-w-2xl'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--mm-line)] pb-4">
        <div>
          <h2 className="mm-display text-2xl font-bold uppercase tracking-wider text-[var(--mm-text)]">
            {settings.businessName}
          </h2>
          {!settings.shopAddress.trim().startsWith('[') && (
            <p className="mm-muted mt-1 text-sm">{settings.shopAddress}</p>
          )}
          {!settings.supportContact.trim().startsWith('[') && (
            <p className="mm-muted text-sm">{settings.supportContact}</p>
          )}
          <p className="mm-muted text-xs">
            {settings.open24Hours ? 'Open 24 hours' : `Open ${settings.operatingOpenTime} – ${settings.operatingCloseTime}`}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <span data-status={booking.status} className="inline-block rounded border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            {booking.status}
          </span>
          <p className="mm-muted mt-2 text-xs uppercase tracking-wider">Booking ID</p>
          <p className="font-mono-tabular text-lg font-bold text-[var(--mm-accent)]">{booking.id}</p>
        </div>
      </div>

      {/* Customer Metadata */}
      <div className="grid grid-cols-1 gap-3 border-b border-[var(--mm-line)] py-4 text-sm sm:grid-cols-3">
        <div>
          <span className="mm-subtle block">Customer Name</span>
          <span className="font-semibold text-[var(--mm-text)]">{booking.customer.name}</span>
        </div>
        <div>
          <span className="mm-subtle block">Mobile Number</span>
          <span className="font-mono-tabular font-semibold text-[var(--mm-text)]">
            {booking.customer.mobile}
          </span>
        </div>
        <div>
          <span className="mm-subtle block">Booked On</span>
          <span className="font-mono-tabular text-[var(--mm-text)]">
            {new Date(booking.createdAt).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </span>
        </div>
      </div>

      {/* Session Line Items */}
      <div className="py-4 space-y-3">
        <p className="text-sm font-bold uppercase tracking-wider text-[var(--mm-accent)]">
          Booked Gaming Sessions ({booking.sessions.length})
        </p>

        <div className="space-y-2.5">
          {booking.sessions.map((session, idx) => {
            const minutesPerBlock = session.blockCount > 0
              ? session.durationMinutes / session.blockCount
              : session.durationMinutes;
            const rateUnit = minutesPerBlock === 60 ? '1 hr' : `${minutesPerBlock} min`;
            return (
              <div
                key={session.id}
                className="rounded-lg border border-[var(--mm-line)] bg-[var(--mm-surface-2)] p-3 text-sm"
              >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-[var(--mm-text)]">
                    {idx + 1}. {session.stationName} — {session.gameName}
                  </p>
                  <p className="mm-muted mt-0.5">
                    {formatReadableDate(session.date)} ·{' '}
                    <span className="whitespace-nowrap font-mono-tabular">
                      {formatTimeRange12Hour(session.startTime, session.endTime)}
                    </span>
                  </p>
                  <p className="mm-muted mt-1 font-mono-tabular text-xs">
                    {session.blockCount} ×{' '}
                    {formatCurrency(session.capturedRate, settings.currencySymbol)} / {rateUnit}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono-tabular text-base font-bold text-[var(--mm-text)]">
                    {formatCurrency(session.total, settings.currencySymbol)}
                  </span>
                  {session.released && (
                    <span className="mt-0.5 block text-xs font-semibold text-[var(--mm-amber)]">Slot Released</span>
                  )}
                </div>
              </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Total Summary */}
      <div className="flex items-center justify-between border-t border-[var(--mm-line)] pt-4">
        <span className="mm-display text-base font-bold uppercase tracking-wider text-[var(--mm-text-dim)]">
          Total Amount (Pay at Counter)
        </span>
        <span className="font-mono-tabular text-2xl font-bold text-[var(--mm-text)]">
          {formatCurrency(booking.total, settings.currencySymbol)}
        </span>
      </div>

      {/* Disclaimer & Footer Note */}
      {settings.printerPreferences.includeDisclaimerOnReceipt && (
        <div className="mm-muted mt-4 rounded-lg border border-[var(--mm-line)] bg-[var(--mm-surface-2)] p-3 text-sm">
          <strong className="text-[var(--mm-text)]">Disclaimer Accepted:</strong> {settings.disclaimerText}
        </div>
      )}

      {settings.printerPreferences.footerNote && (
        <p className="mm-subtle mt-4 text-center text-sm">
          {settings.printerPreferences.footerNote}
        </p>
      )}
    </div>
  );
};
