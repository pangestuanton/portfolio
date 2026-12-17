import { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
    WEIGHT_PRESETS, applyWeights, componentWeightTotal, createComponent, createCourse,
    gradeFromScore, inRange, scoreFromComponents, validComponents,
} from '../gpa';
import type { AssessmentComponent, GpaCourse, GpaSemester } from '../gpa';
import { EditorDialog } from './Editors';
import { format, formatScore } from './format';

interface CalculatorProps {
    components: AssessmentComponent[];
    onChange: (items: AssessmentComponent[]) => void;
}

export function GradeCalculator({ components, onChange }: CalculatorProps) {
    const fields = useRef<HTMLDivElement>(null);
    const total = componentWeightTotal(components);
    const valid = validComponents(components);
    const score = scoreFromComponents(components);
    const missing = components.filter(item => item.weight > 0 && item.score === null).length;
    const difference = Number((100 - total).toFixed(10));

    function update(id: string, change: Partial<AssessmentComponent>) {
        onChange(components.map(item => item.id === id ? { ...item, ...change } : item));
    }

    function add() {
        onChange([...components, createComponent()]);
        requestAnimationFrame(() => fields.current?.querySelector<HTMLInputElement>('.gpa-fields:last-child input')?.focus());
    }

    function replace(next: AssessmentComponent[]) {
        const lost = components.some(item => item.score !== null && !next.some(other => other.id === item.id));
        if (lost && !window.confirm('Komponen yang dihapus sudah memiliki nilai. Lanjutkan?')) return;
        onChange(next);
    }

    return (
        <div className="gpa-components">
            <div className="gpa-line gpa-setup">
                <strong>Komponen penilaian</strong>
                <select value="" aria-label="Pilih susunan komponen" onChange={event => {
                    const preset = WEIGHT_PRESETS[Number(event.target.value)];
                    if (preset) replace(applyWeights(preset.weights, components));
                }}>
                    <option value="" disabled>Atur cepat</option>
                    {WEIGHT_PRESETS.map(({ label, weights }, index) =>
                        <option key={label} value={index}>{label} ({Object.values(weights).join(' / ')}%)</option>)}
                </select>
            </div>
            <div ref={fields} onKeyDown={event => {
                if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
                event.preventDefault();
                const column = event.target.classList.contains('gpa-score-input') ? '.gpa-score-input' : 'input';
                const inputs = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>(column));
                inputs[inputs.indexOf(event.target) + 1]?.focus();
            }}>
                <div className="gpa-fields" aria-hidden="true">
                    <span>Komponen</span><span>Bobot %</span><span>Nilai</span><span>Poin</span>
                </div>
                {components.map((item, index) => {
                    const name = item.name || String(index + 1);
                    const points = item.score !== null && inRange(item.score) && inRange(item.weight)
                        ? item.score * item.weight / 100 : null;
                    return (
                        <div key={item.id} className="gpa-fields">
                            <input aria-label={`Nama komponen ${index + 1}`} value={item.name} placeholder="Nama"
                                onChange={event => update(item.id, { name: event.target.value })} />
                            <input type="number" min="0" max="100" step="any" inputMode="decimal"
                                aria-label={`Bobot ${name}`} value={item.weight} onFocus={event => event.target.select()}
                                onChange={event => update(item.id, { weight: Number(event.target.value) })} />
                            <input className="gpa-score-input" type="number" min="0" max="100" step="any" inputMode="decimal"
                                aria-label={`Nilai ${name}`} data-empty-score={(item.score === null && item.weight > 0) || undefined}
                                value={item.score ?? ''} placeholder="—" onFocus={event => event.target.select()}
                                onChange={event => update(item.id, { score: event.target.value === '' ? null : Number(event.target.value) })} />
                            <span className="gpa-points" title={`Poin ${name}`}>{format(points)}</span>
                            <button type="button" className="quiet" aria-label={`Hapus komponen ${name}`}
                                onClick={() => replace(components.filter(other => other.id !== item.id))}>
                                <Trash2 aria-hidden="true" />
                            </button>
                        </div>
                    );
                })}
            </div>
            <div className="gpa-line gpa-balance">
                <button type="button" className="quiet" onClick={add}>
                    <Plus aria-hidden="true" /> Tambah komponen
                </button>
                <span className={valid ? '' : 'danger'} role="status">
                    Bobot {total}%{difference !== 0
                        ? ` · harus 100% (${difference > 0 ? 'kurang' : 'lebih'} ${Math.abs(difference)}%)`
                        : !valid && ' · isi nilai dan bobot 0–100'}
                </span>
            </div>
            <div className="gpa-line gpa-calculation" aria-live="polite">
                <span>Nilai akhir <strong>{formatScore(score)}</strong></span>
                <span>Grade <strong>{score === null ? '—' : gradeFromScore(score).code}</strong></span>
                {valid && missing > 0 && <small>{missing} nilai belum diisi</small>}
            </div>
        </div>
    );
}

interface QuickCalculatorProps {
    semester?: GpaSemester;
    onClose: () => void;
    onApply: (course: GpaCourse) => void;
    onCreate: (course: GpaCourse) => void;
}

export function QuickCalculator({ semester, onClose, onApply, onCreate }: QuickCalculatorProps) {
    const [blank] = useState(createCourse);
    const [courseId, setCourseId] = useState('');
    const [drafts, setDrafts] = useState(new Map<string, AssessmentComponent[]>());
    const selected = semester?.courses.find(course => course.id === courseId);
    const source = selected ?? blank;
    const draft = { ...source, components: drafts.get(courseId) ?? source.components };
    const ready = scoreFromComponents(draft.components) !== null;

    function save() {
        if (selected) onApply({ ...draft, inputMode: 'components' });
        else onCreate(draft);
    }

    return (
        <EditorDialog wide title="Kalkulator nilai" onCancel={onClose}
            onSave={semester ? save : undefined} saveLabel={selected ? 'Terapkan ke KHS' : 'Tambah ke KHS'}
            saveDisabled={!ready}>
            {!!semester?.courses.length && <label>Mata kuliah
                <select value={courseId} onChange={event => setCourseId(event.target.value)}>
                    <option value="">Hitung tanpa mata kuliah</option>
                    {semester.courses.map(course => <option key={course.id} value={course.id}>
                        {course.code && `${course.code} · `}{course.name || 'Tanpa nama'}
                    </option>)}
                </select>
            </label>}
            <GradeCalculator components={draft.components}
                onChange={components => setDrafts(new Map(drafts).set(courseId, components))} />
            <small>{selected
                ? 'Terapkan untuk mengganti metode dan nilai mata kuliah ini dengan hasil perhitungan komponen.'
                : 'Poin = nilai × bobot / 100. Perhitungan ini tidak mengubah KHS.'}</small>
        </EditorDialog>
    );
}
