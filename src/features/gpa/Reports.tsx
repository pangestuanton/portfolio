import { useState } from 'react';
import { GRADE_SCALE, minimumScoreForGrade, simulateGrade, validComponents } from '../gpa';
import type { CourseResult, GpaSummary, GradeCode } from '../gpa';
import { format } from './CourseTable';

function targetHint({ course, gradePoint }: CourseResult, target: typeof GRADE_SCALE[number]) {
    if (course.inputMode !== 'components') return `Nilai minimum untuk ${target.code} adalah ${target.minimum}.`;
    if (!validComponents(course.components)) return 'Periksa nilai dan pastikan total bobot 100%.';
    if (gradePoint !== null) return gradePoint >= target.point ? 'Target sudah tercapai.' : 'Nilai akhir di bawah target.';
    const minimum = minimumScoreForGrade(target.code, course.components);
    if (minimum === null) return 'Target tidak dapat dicapai dengan bobot yang tersisa.';
    const roundedUp = Math.ceil(Number((minimum * 100).toFixed(8))) / 100;
    return `Rata-rata tertimbang minimum untuk komponen kosong adalah ${roundedUp.toFixed(2)}.`;
}

function Simulation({ summary, courses }: { summary: GpaSummary; courses: CourseResult[] }) {
    const [courseId, setCourseId] = useState('');
    const [grade, setGrade] = useState<GradeCode>('A');
    const selected = courses.find(item => item.course.id === courseId) ?? courses[0];
    const target = GRADE_SCALE.find(item => item.code === grade) ?? GRADE_SCALE[0];
    if (!selected) return <p>Tambahkan mata kuliah untuk mencoba simulasi.</p>;
    return (
        <>
            <div className="gpa-simulation">
                <label>Mata kuliah
                    <select value={selected.course.id} onChange={event => setCourseId(event.target.value)}>
                        {courses.map(({ course }) => <option key={course.id} value={course.id}>
                            {course.code && `${course.code} · `}{course.name || 'Tanpa nama'}
                        </option>)}
                    </select>
                </label>
                <label>Target grade
                    <select value={grade} onChange={event => setGrade(event.target.value as GradeCode)}>
                        {GRADE_SCALE.map(item => <option key={item.code} value={item.code}>{item.code}</option>)}
                    </select>
                </label>
                <strong aria-live="polite">IPK simulasi {format(simulateGrade(summary, selected, grade))}</strong>
            </div>
            <p>{targetHint(selected, target)} Simulasi tidak mengubah nilai aktual.</p>
        </>
    );
}

export function Reports({ summary, courses }: { summary: GpaSummary; courses: CourseResult[] }) {
    return (
        <div className="gpa-reports">
            <details>
                <summary>Simulasi nilai</summary>
                <Simulation summary={summary} courses={courses} />
            </details>
            <details>
                <summary>Riwayat semester dan distribusi grade</summary>
                {summary.semesters.length ? <table aria-label="Riwayat semester">
                    <thead><tr><th>Semester</th><th>SKS dinilai</th><th>IPS</th><th>IPK</th></tr></thead>
                    <tbody>{summary.semesters.map(item => <tr key={item.semester.id}>
                        <th scope="row">{item.semester.name || 'Tanpa nama'}</th>
                        <td>{item.credits}</td><td>{format(item.gpa)}</td>
                        <td>{item.cumulative !== null && <meter aria-hidden="true" min={0} max={4} value={item.cumulative} />}
                            {format(item.cumulative)}</td>
                    </tr>)}</tbody>
                </table> : <p>Belum ada semester.</p>}
                <div className="gpa-marks">
                    <span>Jumlah mata kuliah</span>
                    {GRADE_SCALE.map(({ code }) => <span key={code}>{code} <b>{summary.gradeDistribution[code]}</b></span>)}
                </div>
            </details>
            <details>
                <summary>Skala penilaian</summary>
                <table aria-label="Skala penilaian">
                    <thead><tr><th>Grade</th><th>Nilai akhir</th><th>Bobot grade</th></tr></thead>
                    <tbody>{GRADE_SCALE.map((item, index) => <tr key={item.code}>
                        <th scope="row">{item.code}</th>
                        <td>{item.minimum}–{index ? `<${GRADE_SCALE[index - 1].minimum}` : '100'}</td>
                        <td>{format(item.point)}</td>
                    </tr>)}</tbody>
                </table>
                <p>Nilai kosong tidak memengaruhi IPS atau IPK. Nilai 0 dihitung sebagai E.</p>
            </details>
        </div>
    );
}
