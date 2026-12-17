import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calculator, Download, Moon, Pencil, Plus, Sun, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../../lib/meta';
import { themeToggleLabel, useTheme } from '../../lib/theme';
import { calculateGpa, createCourse, createSemester, emptyGpaData } from '../gpa';
import type { GpaCourse, GpaSemester } from '../gpa';
import { CourseEditor, SemesterEditor } from './Editors';
import { CourseTable } from './CourseTable';
import { QuickCalculator } from './GradeCalculator';
import { format } from './format';
import { Reports } from './Reports';
import { useAcademicData } from './useAcademicData';

const gpaMeta = {
    title: 'Academic Tracker - Pangestu Anton',
    description: 'Kartu hasil studi interaktif untuk menghitung IPS, IPK, dan target nilai.',
    lang: 'id' as const,
    robots: 'noindex, nofollow',
    canonical: 'https://antonique.web.id/gpa',
};

type Editor = { type: 'semester'; draft: GpaSemester } | { type: 'course'; draft: GpaCourse } | { type: 'calculator' };

function upsert<T extends { id: string }>(items: T[], updated: T): T[] {
    return items.some(item => item.id === updated.id)
        ? items.map(item => item.id === updated.id ? updated : item)
        : [...items, updated];
}

interface TabsProps {
    semesters: GpaSemester[];
    selected: GpaSemester;
    onSelect: (id: string) => void;
    onAdd: () => void;
}

function SemesterTabs({ semesters, selected, onSelect, onAdd }: TabsProps) {
    const list = useRef<HTMLDivElement>(null);
    useEffect(() => {
        list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [selected.id]);

    return (
        <div className="gpa-tabs">
            <div role="tablist" aria-label="Semester" ref={list}>
                {semesters.map((semester, index) => {
                    const current = selected.id === semester.id;
                    return (
                        <button key={semester.id} id={`term-${index}`} role="tab" aria-selected={current}
                            aria-controls="gpa-sheet" tabIndex={current ? 0 : -1} onClick={() => onSelect(semester.id)}
                            onKeyDown={event => {
                                const count = semesters.length;
                                const keys: Record<string, number> = {
                                    ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count,
                                    Home: 0, End: count - 1,
                                };
                                const next = keys[event.key];
                                if (next === undefined) return;
                                event.preventDefault();
                                onSelect(semesters[next].id);
                                list.current?.querySelectorAll('button')[next]?.focus();
                            }}>
                            {semester.name || `Semester ${index + 1}`}
                        </button>
                    );
                })}
            </div>
            <button className="quiet" aria-label="Tambah semester" onClick={onAdd}>
                <Plus aria-hidden="true" /><span className="desktop">Semester</span>
            </button>
        </div>
    );
}

export function GpaPage() {
    useDocumentMeta(gpaMeta);
    const { isDark, toggleTheme } = useTheme();
    const { data, notice, warning, save, importData, exportData } = useAcademicData();
    const [selection, setSelection] = useState<string | null>(null);
    const [expanded, setExpanded] = useState<string | null>(null);
    const [editor, setEditor] = useState<Editor | null>(null);
    const fileInput = useRef<HTMLInputElement>(null);
    const summary = useMemo(() => calculateGpa(data), [data]);
    const active = summary.semesters.find(item => item.semester.id === selection) ?? summary.semesters.at(-1);
    const semester = active?.semester;
    const index = semester ? data.semesters.indexOf(semester) : -1;

    function select(id: string | null) {
        setSelection(id);
        setExpanded(null);
        setEditor(null);
    }

    function addSemester() {
        let number = data.semesters.length + 1;
        while (data.semesters.some(item => item.name === `Semester ${number}`)) number++;
        setEditor({ type: 'semester', draft: createSemester(number) });
    }

    function saveSemester(updated: GpaSemester) {
        save({ ...data, semesters: upsert(data.semesters, updated) });
    }

    function submitSemester(term: GpaSemester) {
        saveSemester(term);
        select(term.id);
        requestAnimationFrame(() => {
            document.querySelector<HTMLButtonElement>('.gpa [aria-selected="true"]')?.focus();
        });
    }

    function removeSemester() {
        if (!semester || !window.confirm(`Hapus ${semester.name} dan semua mata kuliahnya?`)) return;
        const semesters = data.semesters.filter(item => item.id !== semester.id);
        save({ ...data, semesters });
        select(semesters[index]?.id ?? null);
    }

    function saveCourse(course: GpaCourse) {
        if (semester) saveSemester({ ...semester, courses: upsert(semester.courses, course) });
    }

    function submitCourse(course: GpaCourse) {
        saveCourse(course);
        setExpanded(course.inputMode === 'components' ? course.id : null);
        setEditor(null);
        requestAnimationFrame(() => {
            const score = document.querySelector<HTMLInputElement>('.gpa-detail [data-empty-score]');
            (score ?? document.getElementById(`gpa-course-${course.id}`))?.focus();
        });
    }

    function removeCourse(course: GpaCourse) {
        if (!semester || !window.confirm(`Hapus ${course.name || 'mata kuliah ini'} beserta nilainya?`)) return;
        saveSemester({ ...semester, courses: semester.courses.filter(item => item.id !== course.id) });
        if (expanded === course.id) setExpanded(null);
        setEditor(null);
    }

    function reset() {
        if (!window.confirm('Hapus seluruh semester dan nilai dari browser ini?')) return;
        save(emptyGpaData(), true);
        select(null);
    }

    const addCourse = () => setEditor({ type: 'course', draft: createCourse() });
    const editingCourse = editor?.type === 'course' && semester?.courses.some(item => item.id === editor.draft.id);

    return (
        <main className="gpa container">
            <header className="gpa-line">
                <div className="gpa-title">
                    <Link to="/" aria-label="Kembali ke portofolio"><ArrowLeft aria-hidden="true" /></Link>
                    <h1>Academic Tracker</h1>
                </div>
                <div className="gpa-actions">
                    <input ref={fileInput} hidden type="file" accept=".json,application/json" aria-label="Berkas GPA"
                        onChange={async event => {
                            const file = event.target.files?.[0];
                            event.target.value = '';
                            if (file && await importData(file)) select(null);
                        }} />
                    <button className="quiet" aria-label="Impor" title="Impor" onClick={() => fileInput.current?.click()}>
                        <Upload aria-hidden="true" /><span className="desktop">Impor</span>
                    </button>
                    <button className="quiet" aria-label="Ekspor" title="Ekspor" onClick={exportData}>
                        <Download aria-hidden="true" /><span className="desktop">Ekspor</span>
                    </button>
                    <button className="quiet" aria-label={themeToggleLabel(isDark, 'id')} onClick={toggleTheme}>
                        {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                    </button>
                </div>
            </header>
            {warning && <p role="alert" className="danger">{warning}</p>}
            {notice && <p role="status">{notice}</p>}
            <dl className="gpa-summary">
                <div><dt>IPK</dt><dd>{format(summary.gpa)}</dd></div>
                <div><dt>Total SKS</dt><dd>{summary.enrolledCredits}</dd></div>
                <div><dt>Semester</dt><dd>{data.semesters.length}</dd></div>
            </dl>

            {semester && <SemesterTabs semesters={data.semesters} selected={semester} onSelect={select} onAdd={addSemester} />}
            <section id="gpa-sheet" role={semester ? 'tabpanel' : undefined} aria-labelledby={semester ? `term-${index}` : 'khs-title'}>
                <div className="gpa-line gpa-tools">
                    <div>
                        <h2 id="khs-title">Kartu Hasil Studi</h2>
                        {semester && <button className="quiet" aria-label="Edit semester" title="Edit semester"
                            onClick={() => setEditor({ type: 'semester', draft: semester })}><Pencil aria-hidden="true" /></button>}
                        {semester?.period && <small>{semester.period}</small>}
                    </div>
                    <div className="gpa-actions">
                        <button onClick={() => setEditor({ type: 'calculator' })} aria-label="Kalkulator nilai">
                            <Calculator aria-hidden="true" /> Kalkulator
                        </button>
                        {!!semester?.courses.length && <button className="solid" onClick={addCourse} aria-label="Tambah mata kuliah">
                            <Plus aria-hidden="true" /> Tambah<span className="desktop">mata kuliah</span>
                        </button>}
                    </div>
                </div>
                <CourseTable active={active} expanded={expanded} onExpand={setExpanded} onUpdate={saveCourse}
                    onAdd={semester ? addCourse : addSemester} onRemove={removeCourse}
                    onEdit={draft => setEditor({ type: 'course', draft })} />
            </section>
            <Reports summary={summary} courses={active?.courses ?? []} />
            <div className="gpa-line gpa-bottom">
                <small>{summary.totalCredits} SKS dinilai{!warning && ' · Data disimpan di browser ini'}</small>
                {(semester || warning) && <button className="quiet" onClick={reset}>Reset data</button>}
            </div>

            {editor?.type === 'calculator' && <QuickCalculator semester={semester} onClose={() => setEditor(null)}
                onApply={submitCourse} onCreate={draft => setEditor({ type: 'course', draft })} />}
            {editor?.type === 'semester' && <SemesterEditor initial={editor.draft} onCancel={() => setEditor(null)}
                onDelete={editor.draft.id === semester?.id ? removeSemester : undefined}
                onSave={submitSemester} />}
            {editor?.type === 'course' && <CourseEditor initial={editor.draft} onCancel={() => setEditor(null)}
                onDelete={editingCourse ? () => removeCourse(editor.draft) : undefined}
                onSave={submitCourse} />}
        </main>
    );
}
