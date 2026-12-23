import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createSeedData } from '../data/seedData';
import {
  buildConfirmedBooking,
  getComputedSlotsForStation,
  validateAllDraftSessions,
} from '../services/bookingEngine';
import { calculateSessionQuote } from './priceCalculator';
import { getTodayDateString, sessionsOverlap } from './dateTime';
import { calculateDailyReport } from './reportCalculator';

describe('Game Centre Booking Engine — Core Rules', () => {
  it('calculates 30-minute block counts and session totals accurately', () => {
    const q30 = calculateSessionQuote('10:00', '10:30', 150);
    assert.equal(q30.durationMinutes, 30);
    assert.equal(q30.blockCount, 1);
    assert.equal(q30.sessionTotal, 150);

    const q90 = calculateSessionQuote('16:00', '17:30', 120);
    assert.equal(q90.durationMinutes, 90);
    assert.equal(q90.blockCount, 3);
    assert.equal(q90.sessionTotal, 360);
  });

  it('rejects bookings shorter than 30 minutes or misaligned with 30-min blocks', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));

    const resShort = buildConfirmedBooking(
      store,
      [{ id: 'd1', stationId: 'ps5', gameId: 'gta-6', date: today, startTime: '16:00', endTime: '16:15' }],
      { name: 'Test User', mobile: '9876543210' },
      true
    );
    assert.equal(resShort.ok, false);
  });

  it('prevents overlapping bookings on the same physical station (including shared PS4 games)', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));

    // PS4 already has GTA 5 booked from 14:00–15:00 in seed data.
    // Booking God of War 3 on PS4 from 14:30–15:30 MUST fail!
    const conflictCheck = validateAllDraftSessions(store, [
      {
        id: 'd-ps4-overlap',
        stationId: 'ps4',
        gameId: 'god-of-war-3',
        date: today,
        startTime: '14:30',
        endTime: '15:30',
      },
    ]);
    assert.equal(conflictCheck.valid, false);
    assert.equal(conflictCheck.conflictingSessionIds.includes('d-ps4-overlap'), true);

    // Adjacent slot 15:00–15:30 does NOT overlap
    assert.equal(sessionsOverlap('14:00', '15:00', '15:00', '15:30'), false);
    const adjacentCheck = validateAllDraftSessions(store, [
      {
        id: 'd-ps4-adj',
        stationId: 'ps4',
        gameId: 'god-of-war-3',
        date: today,
        startTime: '15:00',
        endTime: '15:30',
      },
    ]);
    assert.equal(adjacentCheck.valid, true);
  });

  it('allows simultaneous bookings on DIFFERENT physical stations under one unique Booking ID', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));

    const res = buildConfirmedBooking(
      store,
      [
        { id: 'd1', stationId: 'ps5', gameId: 'gta-6', date: today, startTime: '17:00', endTime: '18:00' },
        { id: 'd2', stationId: 'system', gameId: 'forza-horizon', date: today, startTime: '17:00', endTime: '18:00' },
      ],
      { name: 'Vikram Rao', mobile: '9988776655' },
      true
    );

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.booking.status, 'Confirmed');
      assert.equal(res.booking.sessions.length, 2);
      assert.equal(res.booking.total, 540); // 2*150 + 2*120 = 300 + 240
      assert.match(res.booking.id, /^GC-\d{8}-\d+$/);
    }
  });

  it('blocks multi-session checkout atomically if ANY session conflicts with another or a disabled slot', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));

    // System 13:00–13:30 is disabled in seed data
    const res = buildConfirmedBooking(
      store,
      [
        { id: 'ok-1', stationId: 'ps5', gameId: 'gta-6', date: today, startTime: '18:00', endTime: '18:30' },
        { id: 'bad-disabled', stationId: 'system', gameId: 'assetto-corsa', date: today, startTime: '13:00', endTime: '13:30' },
      ],
      { name: 'Priya Menon', mobile: '9123456789' },
      true
    );

    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.conflictingSessionIds.includes('bad-disabled'), true);
    }
  });

  it('requires disclaimer acceptance and valid customer details', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));

    const res = buildConfirmedBooking(
      store,
      [{ id: 'd1', stationId: 'ps5', gameId: 'gta-6', date: today, startTime: '18:00', endTime: '18:30' }],
      { name: 'Priya Menon', mobile: '9123456789' },
      false
    );
    assert.equal(res.ok, false);
  });

  it('rejects bookings for coming-soon games but allows them after they become available', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));
    const session = {
      id: 'jcb-coming-soon',
      stationId: 'jcb-sand' as const,
      gameId: 'jcb-sand-game',
      date: today,
      startTime: '18:00',
      endTime: '18:30',
    };

    const rejected = buildConfirmedBooking(
      store,
      [session],
      { name: 'Test User', mobile: '9876543210' },
      true
    );
    assert.equal(rejected.ok, false);
    if (!rejected.ok) {
      assert.match(rejected.errors.join(' '), /coming soon/i);
    }

    const jcb = store.games.find((game) => game.id === 'jcb-sand-game');
    assert.ok(jcb);
    jcb.comingSoon = false;
    jcb.status = 'Available';

    const allowed = buildConfirmedBooking(
      store,
      [session],
      { name: 'Test User', mobile: '9876543210' },
      true
    );
    assert.equal(allowed.ok, true);
  });

  it('releases cancelled booking slots back to available and excludes cancelled bookings from daily revenue', () => {
    const store = createSeedData(new Date('2026-12-08T10:00:00'));
    const today = getTodayDateString(new Date('2026-12-08T10:00:00'));

    // Seed has a Cancelled booking on jcb-sand 15:00–15:30 -> must appear available!
    const jcbSlots = getComputedSlotsForStation(store, 'jcb-sand', today);
    const slot15 = jcbSlots.find((s) => s.startTime === '15:00');
    assert.equal(slot15?.status, 'available');

    // Daily report revenue = Confirmed(300 + 200) + Completed(240) = 740 (excludes Cancelled 100)
    const report = calculateDailyReport(store, today);
    assert.equal(report.totalRevenue, 740);
    assert.equal(report.cancelledValue, 100);
    assert.equal(report.cancelledBookings, 1);
  });
});
