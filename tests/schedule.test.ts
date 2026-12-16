import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { schedules } from '../src/features/schedule/data';
import {
    days,
    displayDate,
    displayTime,
    durationLabel,
    findConflicts,
    jakartaClock,
    jakartaWeek,
    liveSessions,
    minuteLabel,
    sessionsForDay,
    sharedBreaks,
} from '../src/features/schedule/utils';

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('schedule domain data', () => {
    it('contains 11 ITERA sessions and 7 UNILA sessions with valid unique slots', () => {
        expect(schedules.itera.sessions).toHaveLength(11);
        expect(schedules.unila.sessions).toHaveLength(7);
        const ids = new Set<string>();
        for (const schedule of Object.values(schedules)) {
            for (const session of schedule.sessions) {
                expect(ids.has(session.id)).toBe(false);
                ids.add(session.id);
                expect(session.start).toMatch(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
                expect(session.end).toMatch(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
                expect(session.start < session.end).toBe(true);
                expect(session.day).toBeGreaterThanOrEqual(1);
                expect(session.day).toBeLessThanOrEqual(7);
                expect(session.courses.length).toBeGreaterThan(0);
                expect(session.courses.every(Boolean)).toBe(true);
                expect(session.type).toBeTruthy();
                expect(session.className).toBeTruthy();
            }
        }
    });

    it('keeps the original Monday ITERA overlap at exactly ten minutes', () => {
        const pairs = findConflicts(schedules.itera.sessions);
        expect(pairs).toHaveLength(1);
        expect(pairs[0].a.courses[0]).toBe('Jaringan Komputer');
        expect(pairs[0].b.courses[0]).toBe('Probabilitas dan Statistika');
        expect([pairs[0].start, pairs[0].end, pairs[0].duration]).toEqual(['09:20', '09:30', 10]);
        expect(findConflicts(schedules.unila.sessions)).toHaveLength(0);
    });

    it('handles contained conflicts and excludes touching boundaries and other days', () => {
        const base = schedules.itera.sessions[0];
        const sessions = [
            { ...base, id: 'a', start: '07:00', end: '10:00' },
            { ...base, id: 'b', start: '08:00', end: '09:00' },
            { ...base, id: 'c', start: '10:00', end: '11:00' },
            { ...base, id: 'd', day: 2, start: '08:00', end: '09:00' },
        ];
        const pairs = findConflicts(sessions);
        expect(pairs).toHaveLength(1);
        expect(pairs[0].duration).toBe(60);
    });

    it('switches the Jakarta day at 17:00 UTC across the week boundary', () => {
        const sunday = jakartaWeek(new Date('2026-11-15T16:59:59Z'));
        const monday = jakartaWeek(new Date('2026-11-15T17:00:00Z'));
        expect(sunday.today).toBe(7);
        expect(sunday.key).toBe('2026-11-15');
        expect(monday.today).toBe(1);
        expect(monday.key).toBe('2026-11-16');
        expect(monday.dates[0].toISOString()).toBe('2026-11-16T00:00:00.000Z');
        expect(monday.dates[6].toISOString()).toBe('2026-11-22T00:00:00.000Z');
    });

    it('keeps week dates correct across a year boundary regardless of host timezone', () => {
        const week = jakartaWeek(new Date('2026-12-31T18:00:00Z'));
        expect(week.key).toBe('2027-01-01');
        expect(week.today).toBe(5);
        expect(week.dates[0].toISOString().slice(0, 10)).toBe('2026-12-28');
        expect(week.dates[6].toISOString().slice(0, 10)).toBe('2027-01-03');
        expect(displayDate(week.dates[4])).toBe('1 Januari');
        expect(displayTime('07:30')).toBe('07.30');
    });

    it('returns no sessions on UNILA empty days and campus weekends', () => {
        for (const day of [3, 4, 6, 7]) expect(sessionsForDay(schedules.unila.sessions, day)).toEqual([]);
        for (const day of [6, 7]) expect(sessionsForDay(schedules.itera.sessions, day)).toEqual([]);
        expect(days).toHaveLength(7);
        expect(sessionsForDay([...schedules.unila.sessions].reverse(), 2).map(session => session.start))
            .toEqual(['07:30', '09:30', '13:00', '15:10']);
    });

    it('shares combined courses and lecturers while keeping unknown source data absent', () => {
        const combined = schedules.unila.sessions.filter(session => session.courses.length > 1);
        expect(combined).toHaveLength(2);
        expect(combined[0].courses).toEqual(['Ilmu Negara', 'Pengantar Ilmu Politik']);
        expect(combined[1].courses).toEqual(['PIH dan PHI', 'Pancasila']);
        expect(combined[1].lecturers).toEqual(['Abdul Halim, M.Pd.']);
        for (const course of ['Pemrograman Berorientasi Objek', 'Basis Data']) {
            const sessions = schedules.itera.sessions.filter(session => session.courses.includes(course));
            expect(sessions.find(session => session.type === 'Praktikum')?.lecturers)
                .toEqual(sessions.find(session => session.type === 'Kuliah')?.lecturers);
        }
        expect(schedules.itera.semester).toBe('Gasal 2026/2027');
        expect(schedules.itera.sessions.find(session => session.className === 'B05')?.room).toBeNull();
        expect(schedules.unila.sessions.every(session => session.className === '26C')).toBe(true);
    });

    it('merges overlapping campus schedules into shared breaks of at least thirty minutes', () => {
        const all = Object.values(schedules).flatMap(schedule => schedule.sessions);
        expect(sharedBreaks(all, 1)).toEqual([
            { start: 420, end: 450, duration: 30 },
            { start: 720, end: 780, duration: 60 },
            { start: 940, end: 1260, duration: 320 },
        ]);
        expect(sharedBreaks(all, 2)).toEqual([
            { start: 720, end: 780, duration: 60 },
            { start: 1010, end: 1260, duration: 250 },
        ]);
        expect(sharedBreaks(all, 6)).toEqual([{ start: 420, end: 1260, duration: 840 }]);
        expect(schedules.itera.owner).toBe('Pangestu Anton');
        expect(schedules.unila.owner).toBe('Aura Leviona');
    });

    it('clips shared comparisons to bounds and handles a fully occupied day', () => {
        const base = schedules.itera.sessions[0];
        const occupied = [
            { ...base, start: '06:00', end: '12:00' },
            { ...base, start: '11:00', end: '22:00' },
        ];
        expect(sharedBreaks(occupied, 1)).toEqual([]);
        expect(sharedBreaks([base], 1, { start: 600, end: 660 }))
            .toEqual([{ start: 600, end: 660, duration: 60 }]);
        expect(minuteLabel(940)).toBe('15.40');
        expect(durationLabel(320)).toBe('5 jam 20 menit');
        expect(durationLabel(30)).toBe('30 menit');
        expect(durationLabel(60)).toBe('1 jam');
    });

    it('reports live status with both ongoing sessions and exclusive end times', () => {
        const sessions = schedules.itera.sessions;
        expect(liveSessions(sessions, 1, 560).active.map(session => session.id)).toEqual(['it-sen-1', 'it-sen-2']);
        expect(liveSessions(sessions, 1, 570).active.map(session => session.id)).toEqual(['it-sen-2']);
        expect(liveSessions(sessions, 1, 449).next?.id).toBe('it-sen-1');
        expect(liveSessions(sessions, 1, 940).active).toHaveLength(0);
        expect(liveSessions(sessions, 1, 940).next).toBeNull();
        expect(liveSessions(sessions, 6, 600).hasSessions).toBe(false);
    });

    it('formats the WIB clock and represents midnight as 00:00', () => {
        const clock = jakartaClock(new Date('2026-11-15T17:00:00Z'));
        expect(clock.time).toBe('00:00');
        expect(clock.minute).toBe(0);
        expect(clock.today).toBe(1);
        expect(jakartaClock(new Date('2026-11-16T02:20:00Z')).minute).toBe(560);
    });
});

describe('schedule route privacy and coming-soon page', () => {
    it('stays out of the landing page and sitemap while Vercel rewrites private routes', () => {
        expect(read('../index.html')).not.toMatch(/href=["'][^"']*schedule/);
        expect(read('../public/sitemap.xml')).not.toMatch(/\/schedule/);
        expect(read('../public/sitemap.xml')).not.toMatch(/\/love/);
        expect(read('../public/robots.txt')).toMatch(/Disallow: \/assets\/moments\//);
        expect(read('../public/robots.txt')).toMatch(/Sitemap: https:\/\/antonique\.web\.id\/sitemap\.xml/);

        const config = JSON.parse(read('../vercel.json')) as {
            rewrites: { source: string; destination: string }[];
            headers: { source: string; headers: { key: string; value: string }[] }[];
        };
        for (const path of ['/schedule', '/schedule/', '/love', '/love/']) {
            expect(config.rewrites.some(rule => rule.source === path && rule.destination === '/index.html')).toBe(true);
            const headerRule = config.headers.find(rule => rule.source === path);
            expect(headerRule?.headers.some(header => header.key === 'X-Robots-Tag' && header.value === 'noindex, nofollow')).toBe(true);
        }

        const page = read('../src/features/schedule/SchedulePage.tsx');
        expect(page).toMatch(/robots: 'noindex, nofollow'/);
        expect(page).toMatch(/title: 'Jadwal Perkuliahan - Pangestu Anton'/);
        expect(page).toMatch(/lang: 'id'/);
        expect(page).toMatch(/canonical: 'https:\/\/antonique\.web\.id\/schedule'/);
    });

    it('serves the Genap coming-soon content instead of the archived Gasal timetable UI', () => {
        const page = read('../src/features/schedule/SchedulePage.tsx');
        expect(page).toMatch(/id="genapComingSoon"/);
        expect(page).toMatch(/Semester Genap/);
        expect(page).toMatch(/Pangestu Anton &amp; Aura Leviona/);
        expect(page).toMatch(/<span>Pangestu Anton<\/span> di kiri/);
        expect(page).toMatch(/<span>Aura Leviona<\/span> di kanan/);
        expect(page).not.toMatch(/id="(sharedTime|scheduleContent|dayNavigation|scheduleNow|sessionDialog)"/);
        expect(page).not.toMatch(/schedule\/app\.mjs/);
        expect(schedules.itera.semester).toBe('Gasal 2026/2027');
        expect(schedules.itera.sessions).toHaveLength(11);
        expect(schedules.unila.sessions).toHaveLength(7);
    });
});
