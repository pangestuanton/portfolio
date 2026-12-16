export type GradeCode = 'A' | 'AB' | 'B' | 'BC' | 'C' | 'D' | 'E';
export type CourseInputMode = 'components' | 'numeric' | 'letter';

export interface AssessmentComponent { id: string; name: string; weight: number; score: number | null; }
export interface GpaCourse { id: string; name: string; code: string; credits: number; inputMode: CourseInputMode; directScore: number | null; letter: GradeCode | null; components: AssessmentComponent[]; }
export interface GpaSemester { id: string; name: string; period: string; courses: GpaCourse[]; }
export interface GpaData { version: 1; semesters: GpaSemester[]; }
export interface CourseResult { course: GpaCourse; finalScore: number | null; grade: GradeCode | null; gradePoint: number | null; qualityPoints: number | null; complete: boolean; }
export interface SemesterResult { semester: GpaSemester; courses: CourseResult[]; credits: number; qualityPoints: number; gpa: number | null; }
export interface GpaSummary { semesters: SemesterResult[]; totalCredits: number; totalQualityPoints: number; gpa: number | null; gradeDistribution: Record<GradeCode, number>; }

export const GRADE_SCALE: ReadonlyArray<{ code: GradeCode; minimum: number; point: number }> = [
    { code: 'A', minimum: 75, point: 4 }, { code: 'AB', minimum: 70, point: 3.5 }, { code: 'B', minimum: 65, point: 3 },
    { code: 'BC', minimum: 60, point: 2.5 }, { code: 'C', minimum: 50, point: 2 }, { code: 'D', minimum: 40, point: 1 }, { code: 'E', minimum: 0, point: 0 },
];
export const COMPONENT_PRESETS = ['Tugas', 'Kuis', 'Praktikum', 'UTS', 'UAS'];
const GRADE_CODES: GradeCode[] = ['A', 'AB', 'B', 'BC', 'C', 'D', 'E'];

export function createId(prefix: string): string { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }
export function createComponent(name = 'Komponen', weight = 0): AssessmentComponent { return { id: createId('component'), name, weight, score: null }; }
export function createCourse(): GpaCourse {
    return { id: createId('course'), name: '', code: '', credits: 3, inputMode: 'components', directScore: null, letter: null, components: [createComponent('Tugas', 20), createComponent('Kuis', 10), createComponent('Praktikum', 20), createComponent('UTS', 20), createComponent('UAS', 30)] };
}
export function createSemester(index = 1): GpaSemester { return { id: createId('semester'), name: `Semester ${index}`, period: '', courses: [createCourse()] }; }
export function emptyGpaData(): GpaData { return { version: 1, semesters: [] }; }
export function gradeFromScore(score: number): { code: GradeCode; point: number } {
    const safeScore = Math.max(0, Math.min(100, score));
    const grade = GRADE_SCALE.find(item => safeScore >= item.minimum) ?? GRADE_SCALE[GRADE_SCALE.length - 1];
    return { code: grade.code, point: grade.point };
}
export function scoreFromComponents(components: AssessmentComponent[]): number | null {
    if (!components.length || componentWeightTotal(components) !== 100 || components.some(component => component.score === null)) return null;
    return components.reduce((total, component) => total + (component.score ?? 0) * component.weight / 100, 0);
}
export function componentWeightTotal(components: AssessmentComponent[]): number { return components.reduce((total, component) => total + (Number.isFinite(component.weight) ? component.weight : 0), 0); }
export function courseResult(course: GpaCourse): CourseResult {
    const finalScore = course.inputMode === 'components' ? scoreFromComponents(course.components) : course.inputMode === 'numeric' ? course.directScore : course.letter ? GRADE_SCALE.find(item => item.code === course.letter)?.minimum ?? null : null;
    const gradeData = finalScore === null ? course.letter ? GRADE_SCALE.find(item => item.code === course.letter) ?? null : null : gradeFromScore(finalScore);
    const complete = finalScore !== null && course.credits > 0;
    return { course, finalScore, grade: gradeData?.code ?? null, gradePoint: complete ? gradeData?.point ?? null : null, qualityPoints: complete && gradeData ? course.credits * gradeData.point : null, complete };
}
export function calculateGpa(data: GpaData): GpaSummary {
    const semesters = data.semesters.map(semester => { const courses = semester.courses.map(courseResult); const evaluated = courses.filter(result => result.complete); const credits = evaluated.reduce((total, result) => total + result.course.credits, 0); const qualityPoints = evaluated.reduce((total, result) => total + (result.qualityPoints ?? 0), 0); return { semester, courses, credits, qualityPoints, gpa: credits ? qualityPoints / credits : null }; });
    const evaluated = semesters.flatMap(item => item.courses).filter(result => result.complete); const totalCredits = evaluated.reduce((total, result) => total + result.course.credits, 0); const totalQualityPoints = evaluated.reduce((total, result) => total + (result.qualityPoints ?? 0), 0);
    const gradeDistribution = GRADE_CODES.reduce((counts, code) => ({ ...counts, [code]: evaluated.filter(result => result.grade === code).length }), {} as Record<GradeCode, number>);
    return { semesters, totalCredits, totalQualityPoints, gpa: totalCredits ? totalQualityPoints / totalCredits : null, gradeDistribution };
}
export function minimumScoreForGrade(target: GradeCode, components: AssessmentComponent[]): number | null {
    if (componentWeightTotal(components) !== 100) return null;
    const targetMinimum = GRADE_SCALE.find(item => item.code === target)?.minimum ?? 0; const known = components.reduce((total, component) => total + (component.score === null ? 0 : component.score * component.weight / 100), 0); const missingWeight = components.filter(component => component.score === null).reduce((total, component) => total + component.weight, 0);
    if (missingWeight === 0) return known >= targetMinimum ? 0 : null;
    return Math.max(0, Math.min(100, (targetMinimum - known) * 100 / missingWeight));
}
export function isValidGpaData(value: unknown): value is GpaData { if (!value || typeof value !== 'object') return false; const candidate = value as Partial<GpaData>; return candidate.version === 1 && Array.isArray(candidate.semesters); }
