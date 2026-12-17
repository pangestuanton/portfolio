import { useState } from 'react';
import { emptyGpaData, isValidGpaData } from '../gpa';
import type { GpaData } from '../gpa';

const storageKey = 'antonique-gpa-data';

function readData() {
    try {
        const raw = localStorage.getItem(storageKey);
        if (raw === null) return { data: emptyGpaData(), warning: '' };
        const data: unknown = JSON.parse(raw);
        if (isValidGpaData(data)) return { data, warning: '' };
    } catch {
        // Keep an unreadable record intact until an explicit replacement.
    }
    return { data: emptyGpaData(), warning: 'Data lokal tidak terbaca. Impor cadangan atau reset untuk mengaktifkan penyimpanan.' };
}

export function useAcademicData() {
    const [initial] = useState(readData);
    const [data, setData] = useState(initial.data);
    const [protectedRecord, setProtectedRecord] = useState(Boolean(initial.warning));
    const [warning, setWarning] = useState(initial.warning);
    const [notice, setNotice] = useState('');

    function save(next: GpaData, replace = false) {
        setData(next);
        setNotice('');
        if (protectedRecord && !replace) return;
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
            setProtectedRecord(false);
            setWarning('');
        } catch {
            setWarning('Data belum tersimpan di browser. Ekspor data sebelum menutup halaman.');
        }
    }

    async function importData(file: File) {
        try {
            const parsed: unknown = JSON.parse(await file.text());
            if (!isValidGpaData(parsed)) throw new Error();
            if (!window.confirm('Ganti seluruh data dengan isi berkas ini?')) return false;
            save(parsed, true);
            setNotice('Data berhasil diimpor.');
            return true;
        } catch {
            setNotice('Gagal mengimpor. Pilih berkas JSON hasil ekspor GPA.');
            return false;
        }
    }

    function exportData() {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'antonique-gpa.json';
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return { data, warning, notice, save, importData, exportData };
}
