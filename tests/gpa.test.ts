import { describe, expect, it } from 'vitest';
import {
    calculateGpa, courseResult, createCourse, createComponent, createSemester, gradeFromScore,
    minimumScoreForGrade, scoreFromComponents, simulateGrade, type GpaData,
} from '../src/features/gpa';

describe('GPA domain calculations', () => {
    it('maps Indonesian grade boundaries precisely', () => {
        expect(gradeFromScore(75)).toEqual({ code: 'A', point: 4 });
        expect(gradeFromScore(74.99)).toEqual({ code: 'AB', point: 3.5 });
        expect(gradeFromScore(70)).toEqual({ code: 'AB', point: 3.5 });
        expect(gradeFromScore(69.99)).toEqual({ code: 'B', point: 3 });
        expect(gradeFromScore(0)).toEqual({ code: 'E', point: 0 });
    });

    it('keeps empty scores out while counting an explicit zero as E', () => {
        const course = createCourse();
        expect(courseResult(course).complete).toBe(false);
        const zeroCourse = { ...course, inputMode: 'numeric' as const, directScore: 0 };
        expect(courseResult(zeroCourse)).toMatchObject({ complete: true, finalScore: 0, grade: 'E', gradePoint: 0, qualityPoints: 0 });
    });

    it('requires component weights to total 100 percent', () => {
        const components = createCourse().components;
        expect(scoreFromComponents(components)).toBeNull();
        const complete = components.map(component => ({ ...component, score: 80 }));
        expect(scoreFromComponents(complete)).toBe(80);
        expect(minimumScoreForGrade('A', complete)).toBe(0);
        expect(scoreFromComponents([...complete, createComponent('Opsional', 0)])).toBe(80);
    });

    it('calculates IPS and cumulative IPK from evaluated credits only', () => {
        const first = { ...createCourse(), credits: 3, inputMode: 'numeric' as const, directScore: 80 };
        const second = { ...createCourse(), credits: 2, inputMode: 'numeric' as const, directScore: 60 };
        const empty = { ...createCourse(), credits: 4, inputMode: 'numeric' as const, directScore: null };
        const data: GpaData = { version: 1, semesters: [{ id: 's1', name: 'Semester 1', period: '', courses: [first, empty] }, { id: 's2', name: 'Semester 2', period: '', courses: [second] }] };
        const result = calculateGpa(data);
        expect(result.semesters[0].gpa).toBe(4);
        expect(result.semesters[1].gpa).toBe(2.5);
        expect(result.semesters[1].cumulative).toBe(3.4);
        expect(result.enrolledCredits).toBe(9);
        expect(result.totalCredits).toBe(5);
        expect(result.gpa).toBe(3.4);
    });

    it('calculates the minimum missing component score for a target', () => {
        const components = createCourse().components.map(component => ({ ...component, score: component.name === 'UAS' ? null : 80 }));
        expect(minimumScoreForGrade('A', components)).toBeCloseTo(63.3333, 3);
    });

    it('uses only the selected method and does not infer a numeric score from a letter', () => {
        const course = { ...createCourse(), letter: 'AB' as const };
        expect(courseResult({ ...course, inputMode: 'letter' })).toMatchObject({
            grade: 'AB', finalScore: null, gradePoint: 3.5, qualityPoints: 10.5,
        });
        expect(courseResult(course).grade).toBeNull();
        expect(courseResult({ ...course, inputMode: 'numeric' }).grade).toBeNull();
    });

    it('rejects invalid inputs and weights and distinguishes impossible targets from 100', () => {
        const known = { ...createComponent('UTS', 50), score: 50 };
        const remaining = createComponent('UAS', 50);
        expect(minimumScoreForGrade('A', [known, remaining])).toBe(100);
        expect(minimumScoreForGrade('A', [{ ...known, score: 49 }, remaining])).toBeNull();
        expect(scoreFromComponents([known, { ...known, weight: 49 }])).toBeNull();
        expect(scoreFromComponents([known, { ...remaining, score: 101 }])).toBeNull();
        expect(scoreFromComponents([33.3, 33.3, 33.4].map(weight => ({ ...known, weight, score: 75 })))).toBe(75);
    });

    it('projects the first pending grade and replaces an existing grade without double counting credits', () => {
        const course = createCourse();
        const semester = { ...createSemester(), courses: [course] };
        const summary = calculateGpa({ version: 1, semesters: [semester] });
        expect(simulateGrade(summary, courseResult(course), 'B')).toBe(3);
        expect(summary.gpa).toBeNull();
        course.inputMode = 'numeric';
        course.directScore = 0;
        const graded = calculateGpa({ version: 1, semesters: [semester] });
        expect(simulateGrade(graded, courseResult(course), 'A')).toBe(4);
        expect(graded.gpa).toBe(0);
    });
});
