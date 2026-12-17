import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { GRADE_SCALE } from '../gpa';
import type { CourseInputMode, GpaCourse, GpaSemester, GradeCode } from '../gpa';

interface DialogProps {
    title: string;
    children: ReactNode;
    onCancel: () => void;
    onSave?: () => void;
    saveLabel?: string;
    saveDisabled?: boolean;
    wide?: boolean;
    onDelete?: () => void;
}

export function EditorDialog({ title, children, onCancel, onSave, onDelete, saveLabel = 'Simpan', saveDisabled, wide }: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        const dialog = ref.current;
        const trigger = document.activeElement;
        dialog?.showModal();
        if (!wide) dialog?.querySelector('input')?.select();
        return () => {
            dialog?.close();
            if (trigger instanceof HTMLElement) trigger.focus();
        };
    }, [wide]);

    return (
        <dialog className={wide ? 'gpa-editor gpa-wide' : 'gpa-editor'} ref={ref} aria-labelledby="editor-title" onCancel={onCancel}>
            <form onSubmit={event => { event.preventDefault(); onSave?.(); }}>
                <h2 id="editor-title">{title}</h2>
                {children}
                <div className="gpa-actions">
                    {onDelete && <button type="button" className="danger" onClick={onDelete}>
                        <Trash2 aria-hidden="true" /> Hapus
                    </button>}
                    <button type="button" onClick={onCancel}>{onSave ? 'Batal' : 'Tutup'}</button>
                    {onSave && <button type="submit" className="solid" disabled={saveDisabled}>{saveLabel}</button>}
                </div>
            </form>
        </dialog>
    );
}

interface EditorProps<T> {
    initial: T;
    onSave: (value: T) => void;
    onCancel: () => void;
    onDelete?: () => void;
}

export function SemesterEditor({ initial, onSave, ...actions }: EditorProps<GpaSemester>) {
    const [name, setName] = useState(initial.name);
    const [period, setPeriod] = useState(initial.period);
    return (
        <EditorDialog {...actions} title={actions.onDelete ? 'Edit semester' : 'Tambah semester'}
            onSave={() => onSave({ ...initial, name: name.trim(), period: period.trim() })}>
            <label>Nama semester
                <input required pattern=".*\S.*" value={name} onChange={event => setName(event.target.value)} />
            </label>
            <label>Periode (opsional)
                <input value={period} onChange={event => setPeriod(event.target.value)} />
            </label>
        </EditorDialog>
    );
}

export function CourseEditor({ initial, onSave, ...actions }: EditorProps<GpaCourse>) {
    const [draft, setDraft] = useState(initial);
    const [credits, setCredits] = useState(String(initial.credits));
    const update = (fields: Partial<GpaCourse>) => setDraft({ ...draft, ...fields });
    return (
        <EditorDialog {...actions} title={actions.onDelete ? 'Edit mata kuliah' : 'Tambah mata kuliah'}
            onSave={() => onSave({ ...draft, name: draft.name.trim(), code: draft.code.trim(), credits: Number(credits) })}>
            <label>Nama mata kuliah
                <input required pattern=".*\S.*" value={draft.name} onChange={event => update({ name: event.target.value })} />
            </label>
            <div className="gpa-pair">
                <label>Kode
                    <input value={draft.code} onChange={event => update({ code: event.target.value })} />
                </label>
                <label>SKS
                    <input type="number" required min="1" max="30" inputMode="numeric"
                        value={credits} onChange={event => setCredits(event.target.value)} />
                </label>
            </div>
            <label>Metode penilaian
                <select value={draft.inputMode} onChange={event => update({ inputMode: event.target.value as CourseInputMode })}>
                    <option value="components">Komponen penilaian</option>
                    <option value="numeric">Nilai angka</option>
                    <option value="letter">Nilai huruf</option>
                </select>
            </label>
            {draft.inputMode === 'components' && <small>Isi bobot dan nilai di baris mata kuliah setelah disimpan.</small>}
            {draft.inputMode === 'numeric' && <label>Nilai akhir (0–100)
                <input type="number" inputMode="decimal" min="0" max="100" step="any" placeholder="Belum dinilai"
                    value={draft.directScore ?? ''} onChange={event => update({
                        directScore: event.target.value === '' ? null : Number(event.target.value),
                    })} />
            </label>}
            {draft.inputMode === 'letter' && <label>Nilai huruf
                <select value={draft.letter ?? ''} onChange={event => update({ letter: event.target.value as GradeCode || null })}>
                    <option value="">Belum dinilai</option>
                    {GRADE_SCALE.map(item => <option key={item.code} value={item.code}>{item.code} · {item.point.toFixed(2)}</option>)}
                </select>
            </label>}
        </EditorDialog>
    );
}
