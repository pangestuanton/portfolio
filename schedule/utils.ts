import type { Session } from './data.ts';

export const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export function minutes(time: string): number {
    const [hours, mins] = time.split(':').map(Number);
    return hours * 60 + mins;
}

export function displayTime(time: string): string {
    return time.replace(':', '.');
}

export function jakartaWeek(now: Date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(now);
    const part = (type: string): number => Number(parts.find(item => item.type === type)?.value);
    const date = new Date(Date.UTC(part('year'), part('month') - 1, part('day')));
    const today = date.getUTCDay() || 7;
    const dates = days.map((_, index) => {
        const day = new Date(date);
        day.setUTCDate(date.getUTCDate() - today + index + 1);
        return day;
    });
    return { today, dates, key: date.toISOString().slice(0, 10) };
}

export function displayDate(date: Date, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }): string {
    return new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'UTC' }).format(date);
}

export function sessionsForDay(sessions: Session[], day: number): Session[] {
    return sessions.filter(session => session.day === day).sort((a, b) => minutes(a.start) - minutes(b.start));
}

export interface Conflict {
    a: Session;
    b: Session;
    start: string;
    end: string;
    duration: number;
}

/** Return unique pairs; touching boundaries and sessions on different days do not conflict. */
export function findConflicts(sessions: Session[]): Conflict[] {
    const pairs: Conflict[] = [];
    sessions.forEach((a, index) => {
        sessions.slice(index + 1).forEach(b => {
            if (a.day !== b.day) return;
            const start = a.start > b.start ? a.start : b.start;
            const end = a.end < b.end ? a.end : b.end;
            const duration = minutes(end) - minutes(start);
            if (duration > 0) pairs.push({ a, b, start, end, duration });
        });
    });
    return pairs;
}

export interface Gap {
    start: number;
    end: number;
    duration: number;
}

/** Shared gaps in the union of both timetables. Merge overlapping sessions first.
 * Bounds describe a comparison window, not personal availability. */
export function sharedBreaks(sessions: Session[], day: number, { start = 420, end = 1260, minimum = 30 }: { start?: number; end?: number; minimum?: number } = {}): Gap[] {
    const busy = sessionsForDay(sessions, day)
        .map(session => ({ start: Math.max(start, minutes(session.start)), end: Math.min(end, minutes(session.end)) }))
        .filter(slot => slot.end > slot.start);
    const gaps: Gap[] = [];
    let cursor = start;
    for (const slot of busy) {
        if (slot.start - cursor >= minimum) gaps.push({ start: cursor, end: slot.start, duration: slot.start - cursor });
        cursor = Math.max(cursor, slot.end);
    }
    if (end - cursor >= minimum) gaps.push({ start: cursor, end, duration: end - cursor });
    return gaps;
}

export function minuteLabel(value: number): string {
    return `${String(Math.floor(value / 60)).padStart(2, '0')}.${String(value % 60).padStart(2, '0')}`;
}

export function durationLabel(value: number): string {
    const hours = Math.floor(value / 60);
    const mins = value % 60;
    return [hours ? `${hours} jam` : '', mins ? `${mins} menit` : ''].filter(Boolean).join(' ') || '0 menit';
}

export function jakartaClock(now: Date = new Date()) {
    const time = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(now);
    return { ...jakartaWeek(now), time, minute: minutes(time) };
}

/** End times are exclusive: a session ending at 09:30 is finished at 09:30. */
export function liveSessions(sessions: Session[], day: number, minute: number) {
    const today = sessionsForDay(sessions, day);
    return {
        active: today.filter(session => minutes(session.start) <= minute && minute < minutes(session.end)),
        next: today.find(session => minutes(session.start) > minute) || null,
        hasSessions: today.length > 0,
    };
}
