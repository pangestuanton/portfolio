import { gradeFromScore } from '../gpa';

export function format(value: number | null): string {
    return value === null ? '—' : value.toFixed(2);
}

export function formatScore(score: number | null): string {
    if (score === null) return '—';
    const rounded = format(score);
    return gradeFromScore(Number(rounded)).code === gradeFromScore(score).code ? rounded : String(score);
}
