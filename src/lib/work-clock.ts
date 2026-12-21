/** A playful example schedule, not a personal rota. All times are local. */
export const WORK_START = 7 * 60 + 30;
export const WORK_END = 17 * 60;

export function workClock(now: Date) {
  const day = now.getDay();
  const weekend = day === 0 || day === 6;
  const minute = now.getHours() * 60 + now.getMinutes();
  const working = !weekend && minute >= WORK_START && minute < WORK_END;
  const beer = weekend || minute >= WORK_END;
  const next = new Date(now);
  if (working) {
    next.setHours(17, 0, 0, 0);
  } else {
    next.setHours(7, 30, 0, 0);
    if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
    while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
  }
  return { working, beer, weekend, next, minutes: minute };
}

export function countdown(now: Date, next: Date): string {
  const seconds = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  return `${hours} uur ${minutes} min ${rest} sec`;
}
