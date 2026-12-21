import { describe, expect, it } from 'vitest';
import { countdown, workClock } from '../src/lib/work-clock';

const date = (year: number, month: number, day: number, hour: number, minute = 0) =>
  new Date(year, month - 1, day, hour, minute);

describe('de speelse voorbeeldklok', () => {
  it('houdt de grenzen van een werkdag aan', () => {
    expect(workClock(date(2026, 12, 7, 7, 29)).working).toBe(false);
    expect(workClock(date(2026, 12, 7, 7, 30)).working).toBe(true);
    expect(workClock(date(2026, 12, 7, 16, 59)).working).toBe(true);
    expect(workClock(date(2026, 12, 7, 17)).working).toBe(false);
    expect(workClock(date(2026, 12, 7, 17)).beer).toBe(true);
  });
  it('gaat op vrijdag en in het weekend door naar maandag', () => {
    const monday = date(2026, 12, 7, 7, 30).getTime();
    expect(workClock(date(2026, 12, 4, 17)).next.getTime()).toBe(monday);
    expect(workClock(date(2026, 12, 5, 12)).next.getTime()).toBe(monday);
    expect(workClock(date(2026, 12, 6, 12)).beer).toBe(true);
  });
  it('kiest een kalenderdag en behoudt de lokale starttijd rond de wintertijd', () => {
    const next = workClock(date(2026, 10, 25, 1, 30)).next;
    expect([
      next.getFullYear(),
      next.getMonth() + 1,
      next.getDate(),
      next.getHours(),
      next.getMinutes(),
    ]).toEqual([2026, 10, 26, 7, 30]);
  });
  it('telt terug zonder een negatieve tijd te tonen', () => {
    expect(countdown(date(2026, 12, 7, 16, 59), date(2026, 12, 7, 17))).toBe('0 uur 1 min 0 sec');
    expect(countdown(date(2026, 12, 7, 18), date(2026, 12, 7, 17))).toBe('0 uur 0 min 0 sec');
  });
});
