import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../../lib/meta';
import { themeToggleLabel, useTheme } from '../../lib/theme';
import { GRADE_SCALE, calculateGpa, componentWeightTotal, createComponent, createCourse, createSemester, emptyGpaData, isValidGpaData, minimumScoreForGrade, type AssessmentComponent, type CourseInputMode, type GpaCourse, type GpaData, type GpaSemester, type GradeCode } from '../gpa';

const STORAGE_KEY = 'antonique-gpa-data';
const gpaMeta = { title: 'GPA Calculator - Pangestu Anton', description: 'Kalkulator IPS dan IPK dengan komponen penilaian yang dapat disesuaikan.', lang: 'id' as const, robots: 'noindex, nofollow', canonical: 'https://antonique.web.id/gpa' };

function readData(): GpaData {
    try { const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'); return isValidGpaData(saved) ? saved : emptyGpaData(); } catch { return emptyGpaData(); }
}
function formatGpa(value: number | null): string { return value === null ? '—' : value.toFixed(2); }
function numericValue(value: string, fallback: number | null = null): number | null { if (value.trim() === '') return fallback; const parsed = Number(value); return Number.isFinite(parsed) ? parsed : fallback; }

function SummaryCard({ label, value, note }: { label: string; value: string; note: string }) { return <article className="gpa-stat"><span>{label}</span><strong>{value}</strong><small>{note}</small></article>; }

interface CourseEditorProps { course: GpaCourse; onChange: (course: GpaCourse) => void; onRemove: () => void; }
function CourseEditor({ course, onChange, onRemove }: CourseEditorProps) {
    const weightTotal = componentWeightTotal(course.components);
    const result = useMemo(() => calculateGpa({ version: 1, semesters: [{ id: 'preview', name: '', period: '', courses: [course] }] }).semesters[0].courses[0], [course]);
    const update = (changes: Partial<GpaCourse>) => onChange({ ...course, ...changes });
    const updateComponent = (id: string, changes: Partial<AssessmentComponent>) => update({ components: course.components.map(component => component.id === id ? { ...component, ...changes } : component) });
    return <article className="gpa-course">
        <div className="gpa-course-head"><div><span className="gpa-course-index">Mata kuliah</span><h3>{course.name || 'Mata kuliah baru'}</h3></div><button className="gpa-icon-button danger" type="button" aria-label={`Hapus ${course.name || 'mata kuliah'}`} onClick={onRemove}><Trash2 aria-hidden="true" /></button></div>
        <div className="gpa-fields gpa-course-fields">
            <label>Nama<input value={course.name} placeholder="Contoh: Algoritma" onChange={event => update({ name: event.target.value })} /></label>
            <label>Kode<input value={course.code} placeholder="IF1234" onChange={event => update({ code: event.target.value })} /></label>
            <label>SKS<input type="number" min="1" max="30" step="1" value={course.credits} onChange={event => update({ credits: numericValue(event.target.value, 0) ?? 0 })} /></label>
        </div>
        <div className="gpa-course-toolbar"><label>Metode nilai<select value={course.inputMode} onChange={event => update({ inputMode: event.target.value as CourseInputMode })}><option value="components">Komponen penilaian</option><option value="numeric">Nilai akhir angka</option><option value="letter">Nilai huruf</option></select></label><div className="gpa-result" aria-live="polite"><span>{result.complete ? `${result.finalScore?.toFixed(2)} · ${result.grade}` : 'Belum dinilai'}</span>{result.complete && <strong>{result.gradePoint?.toFixed(2)}</strong>}</div></div>
        {course.inputMode === 'components' && <div className="gpa-components">
            <div className="gpa-table-head"><span>Komponen</span><span>Bobot %</span><span>Nilai</span><span /></div>
            {course.components.map(component => <div className="gpa-component-row" key={component.id}><input aria-label="Nama komponen" value={component.name} onChange={event => updateComponent(component.id, { name: event.target.value })} /><input aria-label={`Bobot ${component.name}`} type="number" min="0" max="100" step="1" value={component.weight} onChange={event => updateComponent(component.id, { weight: numericValue(event.target.value, 0) ?? 0 })} /><input aria-label={`Nilai ${component.name}`} type="number" min="0" max="100" step="0.01" placeholder="—" value={component.score ?? ''} onChange={event => updateComponent(component.id, { score: numericValue(event.target.value) })} /><button className="gpa-mini-button" type="button" aria-label={`Hapus komponen ${component.name}`} onClick={() => update({ components: course.components.filter(item => item.id !== component.id) })}><Trash2 aria-hidden="true" /></button></div>)}
            <div className={`gpa-weight-total ${weightTotal !== 100 ? 'invalid' : 'valid'}`}><button className="text-button" type="button" onClick={() => update({ components: [...course.components, createComponent()] })}><Plus aria-hidden="true" /> Tambah komponen</button><span>Total bobot <strong>{weightTotal}%</strong>{weightTotal !== 100 && ' · harus 100%'}</span></div>
        </div>}
        {course.inputMode === 'numeric' && <label className="gpa-direct-input">Nilai akhir angka (0–100)<input type="number" min="0" max="100" step="0.01" placeholder="—" value={course.directScore ?? ''} onChange={event => update({ directScore: numericValue(event.target.value) })} /></label>}
        {course.inputMode === 'letter' && <label className="gpa-direct-input">Nilai huruf<select value={course.letter ?? ''} onChange={event => update({ letter: (event.target.value || null) as GradeCode | null })}><option value="">Pilih grade</option>{GRADE_SCALE.map(item => <option key={item.code} value={item.code}>{item.code} · {item.point.toFixed(2)}</option>)}</select></label>}
    </article>;
}

interface SemesterEditorProps { semester: GpaSemester; index: number; onChange: (semester: GpaSemester) => void; onRemove: () => void; }
function SemesterEditor({ semester, index, onChange, onRemove }: SemesterEditorProps) {
    const updateCourse = (id: string, course: GpaCourse) => onChange({ ...semester, courses: semester.courses.map(item => item.id === id ? course : item) });
    return <section className="gpa-semester" aria-labelledby={`semester-${semester.id}`}>
        <div className="gpa-semester-head"><div className="gpa-fields semester-title-fields"><label><span className="sr-only">Nama semester</span><input id={`semester-${semester.id}`} value={semester.name} aria-label={`Nama semester ${index + 1}`} onChange={event => onChange({ ...semester, name: event.target.value })} /></label><label><span className="sr-only">Periode</span><input placeholder="Periode, mis. 2026/2027 Ganjil" value={semester.period} aria-label="Periode semester" onChange={event => onChange({ ...semester, period: event.target.value })} /></label></div><button className="gpa-icon-button danger" type="button" aria-label={`Hapus ${semester.name}`} onClick={onRemove}><Trash2 aria-hidden="true" /></button></div>
        <div className="gpa-course-list">{semester.courses.map(course => <CourseEditor key={course.id} course={course} onChange={updated => updateCourse(course.id, updated)} onRemove={() => onChange({ ...semester, courses: semester.courses.filter(item => item.id !== course.id) })} />)}</div>
        <button className="secondary-button gpa-add-course" type="button" onClick={() => onChange({ ...semester, courses: [...semester.courses, createCourse()] })}><Plus aria-hidden="true" /> Tambah mata kuliah</button>
    </section>;
}

function Simulation({ data, summary }: { data: GpaData; summary: ReturnType<typeof calculateGpa> }) {
    const courses = data.semesters.flatMap(semester => semester.courses);
    const [selectedId, setSelectedId] = useState(courses[0]?.id ?? '');
    const [target, setTarget] = useState<GradeCode>('A');
    const selected = courses.find(course => course.id === selectedId) ?? courses[0];
    const minimum = selected && selected.inputMode === 'components' ? minimumScoreForGrade(target, selected.components) : null;
    const current = selected ? calculateGpa({ version: 1, semesters: [{ id: 'simulation', name: '', period: '', courses: [selected] }] }).semesters[0].courses[0] : null;
    const targetPoint = GRADE_SCALE.find(item => item.code === target)?.point ?? 0;
    const simulatedGpa = selected && summary.totalCredits ? ((summary.totalQualityPoints - (current?.qualityPoints ?? 0) + selected.credits * targetPoint) / (summary.totalCredits - (current?.complete ? selected.credits : 0) + selected.credits)) : null;
    return <section className="gpa-panel simulation-panel" aria-labelledby="simulation-title"><div className="gpa-panel-heading"><div><p className="section-label">Ruang eksperimen</p><h2 id="simulation-title">Simulasi nilai</h2></div><span className="gpa-quiet-label">Tidak mengubah data aktual</span></div>{selected ? <><div className="gpa-fields simulation-fields"><label>Mata kuliah<select value={selected.id} onChange={event => setSelectedId(event.target.value)}>{courses.map(course => <option key={course.id} value={course.id}>{course.code || 'Tanpa kode'} · {course.name || 'Tanpa nama'}</option>)}</select></label><label>Target grade<select value={target} onChange={event => setTarget(event.target.value as GradeCode)}>{GRADE_SCALE.map(item => <option key={item.code} value={item.code}>{item.code} · min. {item.minimum}</option>)}</select></label></div><div className="simulation-output"><div><span>Nilai minimum pada komponen kosong</span><strong>{minimum === null ? 'Tidak tercapai' : `${minimum.toFixed(2)} / 100`}</strong><small>{selected.inputMode === 'components' ? 'Semua komponen yang terisi tetap dipakai.' : 'Gunakan mode komponen untuk menghitung kebutuhan nilai.'}</small></div><div><span>IPK jika target tercapai</span><strong>{simulatedGpa === null ? '—' : simulatedGpa.toFixed(2)}</strong><small>Proyeksi terpisah dari IPK aktual.</small></div></div></> : <p className="gpa-empty">Tambahkan mata kuliah untuk memulai simulasi.</p>}</section>;
}

export function GpaPage() {
    useDocumentMeta(gpaMeta);
    const { isDark, toggleTheme } = useTheme();
    const [data, setData] = useState<GpaData>(readData);
    const [notice, setNotice] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const summary = useMemo(() => calculateGpa(data), [data]);
    useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* Storage is optional; the in-memory editor remains usable. */ } }, [data]);
    const updateSemester = (id: string, semester: GpaSemester) => setData(current => ({ ...current, semesters: current.semesters.map(item => item.id === id ? semester : item) }));
    const addSemester = () => setData(current => ({ ...current, semesters: [...current.semesters, createSemester(current.semesters.length + 1)] }));
    const exportData = () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'antonique-gpa.json'; anchor.click(); URL.revokeObjectURL(url); setNotice('Data berhasil diekspor.'); };
    const importData = async (file: File) => { try { const parsed: unknown = JSON.parse(await file.text()); if (!isValidGpaData(parsed)) throw new Error('format'); setData(parsed); setNotice('Data berhasil diimpor.'); } catch { setNotice('File tidak valid. Gunakan JSON hasil export dari halaman ini.'); } };
    const resetData = () => { if (window.confirm('Hapus semua semester dan nilai?')) { setData(emptyGpaData()); setNotice('Data direset.'); } };
    return <div className="gpa-page"><header className="gpa-header"><Link className="brand" to="/"><ArrowLeft aria-hidden="true" /> Pangestu Anton</Link><div className="gpa-header-actions"><button className="secondary-button" type="button" onClick={() => fileInputRef.current?.click()}><Upload aria-hidden="true" /> Impor</button><button className="secondary-button" type="button" onClick={exportData}><Download aria-hidden="true" /> Ekspor</button><button className="gpa-theme-button" type="button" onClick={toggleTheme} aria-label={themeToggleLabel(isDark, 'id')}>{isDark ? 'Terang' : 'Gelap'}</button></div><input ref={fileInputRef} className="sr-only" type="file" accept="application/json" onChange={event => { const file = event.target.files?.[0]; if (file) void importData(file); event.target.value = ''; }} /></header>
        <main className="gpa-main container"><div className="gpa-intro"><div><p className="section-label">Kalkulator akademik</p><h1>Nilai yang jelas,<br /><span>semester yang terukur.</span></h1><p>Kelola komponen penilaian, hitung IPS dan IPK, lalu uji skenario tanpa memengaruhi catatan aktual.</p></div><button className="secondary-button" type="button" onClick={resetData}><RotateCcw aria-hidden="true" /> Reset data</button></div>
            <section className="gpa-summary" aria-label="Ringkasan IPK"><SummaryCard label="IPK aktual" value={formatGpa(summary.gpa)} note={`${summary.totalCredits} SKS dinilai`} /><SummaryCard label="Total SKS" value={String(summary.totalCredits)} note="Hanya nilai yang selesai" /><SummaryCard label="Semester" value={String(data.semesters.length)} note={`${summary.semesters.filter(item => item.gpa !== null).length} memiliki IPS`} /><SummaryCard label="Mata kuliah" value={String(summary.semesters.flatMap(item => item.courses).length)} note="Termasuk yang kosong" /></section>
            <div className="gpa-workspace"><div className="gpa-panel gpa-data-panel"><div className="gpa-panel-heading"><div><p className="section-label">Data aktual</p><h2>Semester dan mata kuliah</h2></div><button className="primary-button" type="button" onClick={addSemester}><Plus aria-hidden="true" /> Tambah semester</button></div>{data.semesters.length ? data.semesters.map((semester, index) => <SemesterEditor key={semester.id} semester={semester} index={index} onChange={updated => updateSemester(semester.id, updated)} onRemove={() => setData(current => ({ ...current, semesters: current.semesters.filter(item => item.id !== semester.id) }))} />) : <div className="gpa-empty"><h3>Belum ada data akademik</h3><p>Tambahkan semester untuk mulai menghitung IPS dan IPK.</p><button className="primary-button" type="button" onClick={addSemester}><Plus aria-hidden="true" /> Tambah semester pertama</button></div>}</div><aside className="gpa-side"><Simulation data={data} summary={summary} /><section className="gpa-panel grade-scale"><p className="section-label">Konversi nilai</p><h2>Skala penilaian</h2><div className="grade-scale-list">{GRADE_SCALE.map(item => <div key={item.code}><strong>{item.code}</strong><span>{item.minimum}{item.code === 'A' ? '–100' : '–<' + (GRADE_SCALE[GRADE_SCALE.indexOf(item) - 1]?.minimum ?? 100)}</span><b>{item.point.toFixed(2)}</b></div>)}</div></section></aside></div>
            <section className="gpa-panel gpa-insights"><div className="gpa-panel-heading"><div><p className="section-label">Ringkasan progres</p><h2>Riwayat dan distribusi grade</h2></div></div><div className="gpa-insight-grid"><div><h3>Perkembangan IPK</h3><div className="gpa-chart" role="img" aria-label="Grafik perkembangan IPK per semester">{summary.semesters.map((item, index) => <div className="gpa-chart-column" key={item.semester.id}><div className="gpa-bar" style={{ height: `${Math.max(4, (item.gpa ?? 0) / 4 * 100)}%` }}><span>{formatGpa(item.gpa)}</span></div><small>S{index + 1}</small></div>)}</div></div><div><h3>Distribusi grade</h3><div className="grade-distribution">{GRADE_SCALE.map(item => <div key={item.code}><span>{item.code}</span><div><i style={{ width: `${summary.gradeDistribution[item.code] ? Math.max(5, summary.gradeDistribution[item.code] / Math.max(1, summary.totalCredits) * 100) : 0}%` }} /></div><strong>{summary.gradeDistribution[item.code]}</strong></div>)}</div></div></div></section>
            {notice && <p className="gpa-notice" role="status">{notice}</p>}<p className="gpa-footnote">Data tersimpan otomatis di perangkat ini. Nilai kosong tidak masuk perhitungan IPS atau IPK; nilai 0 tetap dihitung sebagai grade E.</p>
        </main></div>;
}
