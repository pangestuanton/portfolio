import { describe, expect, it } from 'vitest';
import { computeStats, parseMoments, type Moment } from '../src/features/love/moments';

const moment = (overrides: Partial<Moment> = {}): Moment => ({
    id: '1',
    title: 'Graduation Day',
    location: 'SMA',
    year: '2026',
    description: 'A special milestone.',
    image: '/assets/moments/graduate.jpg',
    ...overrides,
});

describe('gallery moments validation', () => {
    it('accepts arrays where every required field is a string', () => {
        expect(parseMoments([moment()])).toHaveLength(1);
        expect(parseMoments([moment({ date: 'Juni 2026', alt: 'Photo', driveUrl: 'https://example.com' })])).toHaveLength(1);
    });

    it('rejects non-arrays and entries missing required string fields', () => {
        expect(() => parseMoments(null)).toThrow(/Invalid gallery data/);
        expect(() => parseMoments({ title: 'x' })).toThrow(/Invalid gallery data/);
        for (const field of ['title', 'location', 'year', 'image', 'description']) {
            const broken = { ...moment() } as Record<string, unknown>;
            broken[field] = 42;
            expect(() => parseMoments([broken]), field).toThrow(/Invalid gallery data/);
            delete broken[field];
            expect(() => parseMoments([broken]), field).toThrow(/Invalid gallery data/);
        }
    });
});

describe('gallery archive stats', () => {
    it('summarizes a single moment like the original page', () => {
        expect(computeStats([moment()])).toEqual({
            timeline: '2026',
            count: '1',
            location: 'SMA',
            counter: '01 / 01',
        });
    });

    it('computes the year range, spot count and padded counter for multiple moments', () => {
        const moments = [
            moment({ id: '1', year: '2024', location: 'SMA' }),
            moment({ id: '2', year: '2026', location: 'ITERA' }),
            moment({ id: '3', year: '2025', location: 'SMA' }),
        ];
        expect(computeStats(moments)).toEqual({
            timeline: '2024 - 2026',
            count: '3',
            location: '2 Spots',
            counter: '01 / 03',
        });
    });

    it('ignores unparseable years while preserving the empty-array defaults', () => {
        const withUnknownYear = [
            moment({ id: '1', year: '2023', location: 'SMA' }),
            moment({ id: '2', year: 'unknown', location: 'SMA' }),
        ];
        expect(computeStats(withUnknownYear)).toEqual({
            timeline: '2023',
            count: '2',
            location: 'SMA',
            counter: '01 / 02',
        });
        expect(computeStats([])).toEqual({
            timeline: '2026',
            count: '0',
            location: '0 Spots',
            counter: '00 / 00',
        });
    });
});
