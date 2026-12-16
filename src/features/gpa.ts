/**
 * GPA calculator boundary (future feature).
 *
 * This module declares the domain contract only; no computation is implemented
 * in this phase. The academic data model already lives in schedule/data.ts and
 * is the intended source of truth for a future GPA feature. Keeping this
 * type-only keeps the feature isolated behind an explicit, testable seam.
 */

export type GradeScale = '4.0' | '5.0';

export interface GpaCourse {
    name: string;
    credits: number;
    grade: number;
}

export interface GpaInput {
    scale: GradeScale;
    courses: GpaCourse[];
}

export interface GpaResult {
    points: number;
    credits: number;
    value: number;
}

export type GpaCalculator = (input: GpaInput) => GpaResult;
