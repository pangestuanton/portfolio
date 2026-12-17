import { Fragment } from 'react';
import { ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { componentWeightTotal, createComponent, gradeFromScore, inRange, validComponents, validCredits } from '../gpa';
import type { AssessmentComponent, CourseResult, GpaCourse, SemesterResult } from '../gpa';

export function format(value: number | null): string {
    return value === null ? '—' : value.toFixed(2);
}

interface ComponentFieldsProps {
    components: AssessmentComponent[];
    onChange: (items: AssessmentComponent[]) => void;
}

function ComponentFields({ components, onChange }: ComponentFieldsProps) {
    const update = (id: string, change: Partial<AssessmentComponent>) =>
        onChange(components.map(item => item.id === id ? { ...item, ...change } : item));
    const total = componentWeightTotal(components);
    const valid = validComponents(components);
    return (
        <div className="gpa-components">
            <div className="gpa-fields" aria-hidden="true">
                <span>Komponen</span><span>Bobot %</span><span>Nilai</span>
            </div>
            {components.map((item, index) => {
                const name = item.name || String(index + 1);
                return (
                    <div key={item.id} className="gpa-fields">
                        <input aria-label={`Nama komponen ${index + 1}`} value={item.name} placeholder="Nama"
                            onChange={event => update(item.id, { name: event.target.value })} />
                        <input type="number" min="0" max="100" step="any" inputMode="decimal"
                            aria-label={`Bobot ${name}`} value={item.weight} onFocus={event => event.target.select()}
                            onChange={event => update(item.id, { weight: Number(event.target.value) })} />
                        <input type="number" min="0" max="100" step="any" inputMode="decimal"
                            aria-label={`Nilai ${name}`} data-empty-score={item.score === null || undefined}
                            value={item.score ?? ''} placeholder="—"
                            onChange={event => update(item.id, { score: event.target.value === '' ? null : Number(event.target.value) })} />
                        <button className="quiet" aria-label={`Hapus komponen ${name}`}
                            onClick={() => onChange(components.filter(other => other.id !== item.id))}>
                            <Trash2 aria-hidden="true" />
                        </button>
                    </div>
                );
            })}
            <div className="gpa-line">
                <button className="quiet" onClick={() => onChange([...components, createComponent()])}>
                    <Plus aria-hidden="true" /> Tambah komponen
                </button>
                <span className={valid ? '' : 'danger'} role="status">
                    Bobot {total}%{!valid && (total !== 100 ? ' · harus 100%' : ' · isi nilai dan bobot 0–100')}
                </span>
            </div>
        </div>
    );
}

function scoreLabel({ course, finalScore, grade: resultGrade }: CourseResult) {
    if (!validCredits(course.credits)) return 'Cek SKS';
    if (course.inputMode === 'numeric' && course.directScore !== null && !inRange(course.directScore)) return 'Cek nilai';
    if (course.inputMode === 'components' && !validComponents(course.components)) return 'Cek input';
    if (finalScore === null) return '—';
    const rounded = format(finalScore);
    return gradeFromScore(Number(rounded)).code === resultGrade ? rounded : String(finalScore);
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
                                <td>{course.credits}</td>
                                <td>{scoreLabel(result)}</td>
                                <td><strong>{grade ?? '—'}</strong></td>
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
                                {course.inputMode === 'components' &&
                                    <ComponentFields components={course.components} onChange={components => onUpdate({ ...course, components })} />}
                                <div className="gpa-marks">
                                    <span>{course.inputMode === 'components' ? 'Komponen penilaian'
                                        : course.inputMode === 'numeric' ? 'Nilai angka' : 'Nilai huruf'}</span>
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
