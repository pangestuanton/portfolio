import { Fragment } from 'react';
import { Calculator, ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { GRADE_SCALE, inRange, validComponents, validCredits } from '../gpa';
import type { CourseResult, GpaCourse, SemesterResult } from '../gpa';
import { GradeCalculator } from './GradeCalculator';
import { format, formatScore } from './format';

interface QuickEditProps {
    course: GpaCourse;
    onUpdate: (course: GpaCourse) => void;
}

function CreditsCell({ course, onUpdate }: QuickEditProps) {
    return (
        <input className="gpa-cell" type="number" inputMode="numeric" min="1" max="30" required
            aria-label={`SKS ${course.name}`} key={course.credits} defaultValue={course.credits}
            onFocus={event => event.target.select()}
            onBlur={event => {
                const value = event.target.valueAsNumber;
                if (validCredits(value) && value !== course.credits) onUpdate({ ...course, credits: value });
                else event.target.value = String(course.credits);
            }}
            onKeyDown={event => {
                if (event.key === 'Escape') event.currentTarget.value = String(course.credits);
                if (event.key === 'Enter' || event.key === 'Escape') event.currentTarget.blur();
            }} />
    );
}

function MethodButtons({ course, onUpdate }: QuickEditProps) {
    const methods = [
        ['components', 'Komponen'], ['numeric', 'Angka'], ['letter', 'Huruf'],
    ] as const;
    return (
        <div className="gpa-methods" role="group" aria-label="Metode penilaian">
            {methods.map(([mode, label]) => (
                <button key={mode} aria-pressed={course.inputMode === mode}
                    onClick={() => onUpdate({ ...course, inputMode: mode })}>{label}</button>
            ))}
        </div>
    );
}

function scoreLabel({ course, finalScore }: CourseResult) {
    if (!validCredits(course.credits)) return 'Cek SKS';
    if (!validComponents(course.components)) return 'Cek input';
    return finalScore === null ? 'Hitung' : formatScore(finalScore);
}

interface TableProps {
    active?: SemesterResult;
    expanded: string | null;
    onExpand: (id: string | null) => void;
    onEdit: (course: GpaCourse) => void;
    onRemove: (course: GpaCourse) => void;
    onUpdate: (course: GpaCourse) => void;
    onAdd: () => void;
}

export function CourseTable({ active, expanded, onExpand, onEdit, onRemove, onUpdate, onAdd }: TableProps) {
    return (
        <table className="gpa-courses" aria-label="Kartu hasil studi">
            <thead>
                <tr>
                    <th scope="col">Mata kuliah</th><th scope="col">SKS</th>
                    <th scope="col">Nilai akhir</th><th scope="col">Grade</th><th scope="col">Aksi</th>
                </tr>
            </thead>
            <tbody>
                {!active?.courses.length && <tr><td colSpan={5} className="gpa-empty">
                    <p>{active ? 'Belum ada mata kuliah di semester ini.' : 'Tambahkan semester untuk mulai mengisi KHS.'}</p>
                    <button className="solid" onClick={onAdd}><Plus aria-hidden="true" />
                        {active ? 'Tambah mata kuliah' : 'Tambah semester'}
                    </button>
                </td></tr>}
                {active?.courses.map(result => {
                    const { course, grade } = result;
                    const name = course.name || course.code || 'Tanpa nama';
                    const open = expanded === course.id;
                    const Indicator = open ? ChevronDown : ChevronRight;
                    return (
                        <Fragment key={course.id}>
                            <tr className={open ? 'selected' : undefined}>
                                <th scope="row">
                                    <button className="gpa-name quiet" id={`gpa-course-${course.id}`}
                                        aria-expanded={open} onClick={() => onExpand(open ? null : course.id)}>
                                        <Indicator aria-hidden="true" />
                                        <span><span className="gpa-course-name">{name}</span>
                                            {course.code && course.name && <small>{course.code}</small>}
                                        </span>
                                    </button>
                                </th>
                                <td><CreditsCell course={course} onUpdate={onUpdate} /></td>
                                <td>
                                    {course.inputMode === 'numeric' && <input type="number" className="gpa-cell"
                                        min="0" max="100" step="any" inputMode="decimal" aria-label={`Nilai angka ${name}`}
                                        placeholder="—" value={course.directScore ?? ''} onFocus={event => event.target.select()}
                                        onChange={event => onUpdate({ ...course,
                                            directScore: event.target.value === '' ? null : Number(event.target.value),
                                        })} />}
                                    {course.inputMode === 'components' && <button className="gpa-calc-link quiet"
                                        aria-label={`Kalkulator ${name}, ${scoreLabel(result)}`}
                                        onClick={() => onExpand(open ? null : course.id)}>
                                        <Calculator aria-hidden="true" />{scoreLabel(result)}
                                    </button>}
                                    {course.inputMode === 'letter' && '—'}
                                </td>
                                <td>{course.inputMode === 'letter'
                                    ? <select className="gpa-cell" aria-label={`Grade ${name}`} value={course.letter ?? ''}
                                        onChange={event => onUpdate({ ...course,
                                            letter: GRADE_SCALE.find(item => item.code === event.target.value)?.code ?? null,
                                        })}>
                                        <option value="">—</option>
                                        {GRADE_SCALE.map(item => <option key={item.code}>{item.code}</option>)}
                                    </select>
                                    : <strong>{grade ?? '—'}</strong>}</td>
                                <td>
                                    <button className="quiet" aria-label={`Edit ${name}`} onClick={() => onEdit(course)}>
                                        <Pencil aria-hidden="true" />
                                    </button>
                                    <button className="quiet desktop" aria-label={`Hapus ${name}`} onClick={() => onRemove(course)}>
                                        <Trash2 aria-hidden="true" />
                                    </button>
                                </td>
                            </tr>
                            {open && <tr className="gpa-detail"><td colSpan={5}>
                                <MethodButtons course={course} onUpdate={onUpdate} />
                                {course.inputMode === 'components'
                                    ? <GradeCalculator components={course.components} onChange={components => onUpdate({ ...course, components })} />
                                    : <small className={course.inputMode === 'numeric' && course.directScore !== null && !inRange(course.directScore) ? 'danger' : ''}>
                                        {course.inputMode === 'numeric' ? 'Isi nilai akhir 0–100 pada tabel.' : 'Pilih grade pada tabel.'}
                                    </small>}
                                <div className="gpa-marks">
                                    <span>Bobot grade <b>{format(result.gradePoint)}</b></span>
                                    <span>Angka mutu <b>{format(result.qualityPoints)}</b></span>
                                </div>
                            </td></tr>}
                        </Fragment>
                    );
                })}
            </tbody>
            {active && active.courses.length > 0 && <tfoot><tr><td colSpan={5}>
                <div className="gpa-line">
                    <span>{active.courses.length} mata kuliah · {active.credits} SKS dinilai</span>
                    <strong>IPS {format(active.gpa)}</strong>
                </div>
            </td></tr></tfoot>}
        </table>
    );
}
