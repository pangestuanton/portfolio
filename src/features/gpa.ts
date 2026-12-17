export const GRADE_SCALE = [
    { code: 'A', minimum: 75, point: 4 },
    { code: 'AB', minimum: 70, point: 3.5 },
    { code: 'B', minimum: 65, point: 3 },
    { code: 'BC', minimum: 60, point: 2.5 },
    { code: 'C', minimum: 50, point: 2 },
    { code: 'D', minimum: 40, point: 1 },
    { code: 'E', minimum: 0, point: 0 },
] as const;

export type GradeCode = typeof GRADE_SCALE[number]['code'];
export type CourseInputMode = 'components' | 'numeric' | 'letter';

export interface AssessmentComponent {
    id: string;
    name: string;
    weight: number;
    score: number | null;
}

export interface GpaCourse {
    id: string;
    name: string;
    code: string;
    credits: number;
    inputMode: CourseInputMode;
    directScore: number | null;
    letter: GradeCode | null;
    components: AssessmentComponent[];
}

export interface GpaSemester {
    id: string;
    name: string;
    period: string;
    courses: GpaCourse[];
}

export interface GpaData {
    version: 1;
    semesters: GpaSemester[];
}

export type CourseResult = ReturnType<typeof courseResult>;
export type GpaSummary = ReturnType<typeof calculateGpa>;
export type SemesterResult = GpaSummary['semesters'][number];

function createId(): string {
    return crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function createComponent(name = '', weight = 0): AssessmentComponent {
    return { id: createId(), name, weight, score: null };
}

export const WEIGHT_PRESETS = [
    { label: 'Tugas, UTS, UAS', weights: { Tugas: 30, UTS: 30, UAS: 40 } },
    { label: 'Tugas, Praktikum, UTS, UAS', weights: { Tugas: 20, Praktikum: 20, UTS: 30, UAS: 30 } },
    { label: 'Tugas, Kuis, Praktikum, UTS, UAS', weights: { Tugas: 20, Kuis: 10, Praktikum: 20, UTS: 20, UAS: 30 } },
] as const;

export function applyWeights(weights: Record<string, number>, current: AssessmentComponent[] = []) {
    return Object.entries(weights).map(([name, weight]) => {
        const matching = current.find(item => item.name.trim().toLowerCase() === name.toLowerCase());
        return matching ? { ...matching, weight } : createComponent(name, weight);
    });
}

export function createCourse(): GpaCourse {
    return {
        id: createId(), name: '', code: '', credits: 3,
        inputMode: 'components', directScore: null, letter: null,
        components: applyWeights(WEIGHT_PRESETS[2].weights),
    };
}

export function createSemester(index = 1): GpaSemester {
    return { id: createId(), name: `Semester ${index}`, period: '', courses: [] };
}

export function emptyGpaData(): GpaData {
    return { version: 1, semesters: [] };
}

export function gradeFromScore(score: number) {
    const { code, point } = GRADE_SCALE.find(item => score >= item.minimum) ?? GRADE_SCALE[6];
    return { code, point };
}

export function inRange(value: number): boolean {
    return Number.isFinite(value) && value >= 0 && value <= 100;
}

export function validCredits(value: number): boolean {
    return Number.isInteger(value) && value >= 1 && value <= 30;
}

function normalize(value: number): number {
    return Number(value.toFixed(10));
}

export function componentWeightTotal(components: AssessmentComponent[]): number {
    return normalize(components.reduce((sum, item) => sum + item.weight, 0));
}

export function validComponents(components: AssessmentComponent[]): boolean {
    return componentWeightTotal(components) === 100 &&
        components.every(item => inRange(item.weight) && (item.score === null || inRange(item.score)));
}

export function scoreFromComponents(components: AssessmentComponent[]): number | null {
    if (!validComponents(components) || components.some(item => item.weight > 0 && item.score === null)) return null;
    return normalize(components.reduce((sum, item) => sum + (item.score ?? 0) * item.weight, 0) / 100);
}

export function courseResult(course: GpaCourse) {
    let finalScore: number | null = null;
    if (course.inputMode === 'components') finalScore = scoreFromComponents(course.components);
    if (course.inputMode === 'numeric' && course.directScore !== null && inRange(course.directScore)) {
        finalScore = course.directScore;
    }
    const gradeData = course.inputMode === 'letter'
        ? GRADE_SCALE.find(item => item.code === course.letter)
        : finalScore === null ? null : gradeFromScore(finalScore);
    const gradePoint = gradeData && validCredits(course.credits) ? gradeData.point : null;
    return {
        course, finalScore, grade: gradeData?.code ?? null, gradePoint,
        qualityPoints: gradePoint === null ? null : course.credits * gradePoint,
        complete: gradePoint !== null,
    };
}

export function calculateGpa(data: GpaData) {
    let totalCredits = 0;
    let enrolledCredits = 0;
    let totalQualityPoints = 0;
    const gradeDistribution: Record<GradeCode, number> = { A: 0, AB: 0, B: 0, BC: 0, C: 0, D: 0, E: 0 };
    const semesters = data.semesters.map(semester => {
        const courses = semester.courses.map(courseResult);
        let credits = 0;
        let qualityPoints = 0;
        for (const result of courses) {
            if (validCredits(result.course.credits)) enrolledCredits += result.course.credits;
            if (result.qualityPoints === null || !result.grade) continue;
            credits += result.course.credits;
            qualityPoints += result.qualityPoints;
            gradeDistribution[result.grade]++;
        }
        totalCredits += credits;
        totalQualityPoints += qualityPoints;
        return {
            semester, courses, credits, qualityPoints,
            gpa: credits ? qualityPoints / credits : null,
            cumulative: totalCredits ? totalQualityPoints / totalCredits : null,
        };
    });
    return {
        semesters, totalCredits, enrolledCredits, totalQualityPoints, gradeDistribution,
        gpa: totalCredits ? totalQualityPoints / totalCredits : null,
    };
}

export function minimumScoreForGrade(target: GradeCode, components: AssessmentComponent[]): number | null {
    if (!validComponents(components)) return null;
    const threshold = GRADE_SCALE.find(item => item.code === target)?.minimum ?? 0;
    let missingWeight = 0;
    let known = 0;
    for (const item of components) {
        if (item.score === null) missingWeight += item.weight;
        else known += item.score * item.weight;
    }
    const remaining = normalize(threshold * 100 - known);
    if (remaining <= 0) return 0;
    if (!missingWeight || remaining > normalize(100 * missingWeight)) return null;
    return normalize(remaining / missingWeight);
}

export function simulateGrade(summary: GpaSummary, result: CourseResult, target: GradeCode) {
    const { credits } = result.course;
    if (!validCredits(credits)) return null;
    const points = GRADE_SCALE.find(item => item.code === target)?.point ?? 0;
    const simulatedCredits = summary.totalCredits + (result.complete ? 0 : credits);
    return (summary.totalQualityPoints - (result.qualityPoints ?? 0) + credits * points) / simulatedCredits;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function validList(value: unknown, check: (item: Record<string, unknown>) => boolean): boolean {
    const ids = new Set<string>();
    return Array.isArray(value) && value.every((item: unknown) => {
        if (!isRecord(item) || typeof item.id !== 'string' || !item.id || ids.has(item.id)) return false;
        ids.add(item.id);
        return typeof item.name === 'string' && check(item);
    });
}

function optionalNumber(value: unknown): boolean {
    return value === null || Number.isFinite(value);
}

export function isValidGpaData(value: unknown): value is GpaData {
    if (!isRecord(value) || value.version !== 1) return false;
    return validList(value.semesters, semester =>
        typeof semester.period === 'string' && validList(semester.courses, course =>
            typeof course.code === 'string' && Number.isFinite(course.credits) &&
            (course.inputMode === 'numeric' || course.inputMode === 'letter' || course.inputMode === 'components') &&
            optionalNumber(course.directScore) &&
            (course.letter === null || GRADE_SCALE.some(item => item.code === course.letter)) &&
            validList(course.components, item => Number.isFinite(item.weight) && optionalNumber(item.score))
        )
    );
}
