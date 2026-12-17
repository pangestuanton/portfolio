import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App';
import { ThemeProvider } from '../src/lib/theme';

const storageKey = 'antonique-gpa-data';
const legacy = {
    version: 1,
    semesters: [{
        id: 's1', name: 'Ganjil', period: 'Periode uji',
        courses: [{
            id: 'c1', name: 'Uji', code: 'TES', credits: 2, inputMode: 'components',
            directScore: 0, letter: 'B',
            components: [
                { id: 'a', name: 'UTS', weight: 50, score: 50 },
                { id: 'b', name: 'UAS', weight: 50, score: null },
            ],
        }],
    }],
};

function mount() {
    return render(<ThemeProvider><MemoryRouter initialEntries={['/gpa']}><AppRoutes /></MemoryRouter></ThemeProvider>);
}

function button(name: string) {
    return screen.getByRole('button', { name });
}

function sheet() {
    return within(screen.getByRole('table', { name: 'Kartu hasil studi' }));
}

describe('Academic Tracker', () => {
    it('edits existing component data inline and leaves actual scores untouched by simulations', async () => {
        const user = userEvent.setup();
        localStorage.setItem(storageKey, JSON.stringify(legacy));
        const view = mount();
        expect(screen.getByRole('heading', { name: 'Academic Tracker' })).toBeInTheDocument();
        expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Ganjil');
        expect(sheet().getByText('IPS —')).toBeInTheDocument();
        await user.click(screen.getByText('Simulasi nilai'));
        expect(screen.getByText(/minimum.*100\.00/)).toBeInTheDocument();
        await user.selectOptions(screen.getByRole('combobox', { name: 'Target grade' }), 'B');
        expect(screen.getByText('IPK simulasi 3.00')).toBeInTheDocument();
        expect(localStorage.getItem(storageKey)).toBe(JSON.stringify(legacy));
        await user.click(sheet().getByRole('button', { name: /Uji/, expanded: false }));
        await user.type(screen.getByLabelText('Nilai UAS'), '100');
        expect(sheet().getByText('IPS 4.00')).toBeInTheDocument();
        const weight = screen.getByLabelText('Bobot UAS');
        await user.clear(weight);
        await user.type(weight, '40');
        expect(sheet().getByText(/harus 100%/)).toBeInTheDocument();
        expect(sheet().getByText('IPS —')).toBeInTheDocument();
        await user.click(button('Tambah komponen'));
        await user.type(screen.getByLabelText('Nama komponen 3'), 'Kuis');
        await user.type(screen.getByLabelText('Bobot Kuis'), '10');
        await user.type(screen.getByLabelText('Nilai Kuis'), '0');
        expect(sheet().getByText('IPS 3.00')).toBeInTheDocument();
        view.unmount();
        mount();
        expect(sheet().getByText('IPS 3.00')).toBeInTheDocument();
        await user.click(sheet().getByRole('button', { expanded: false }));
        vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
        await user.click(button('Hapus komponen Kuis'));
        expect(screen.getByLabelText('Nilai Kuis')).toHaveValue(0);
        await user.click(button('Hapus komponen Kuis'));
        expect(screen.queryByLabelText('Bobot Kuis')).not.toBeInTheDocument();
    });

    it('calculates without a semester and keeps matching scores when switching presets', async () => {
        const user = userEvent.setup();
        mount();
        await user.click(button('Kalkulator nilai'));
        const dialog = within(screen.getByRole('dialog'));
        await user.selectOptions(dialog.getByLabelText('Pilih susunan komponen'), '1');
        await user.type(dialog.getByLabelText('Nilai Tugas'), '90');
        await user.keyboard('{Enter}');
        expect(dialog.getByLabelText('Nilai Praktikum')).toHaveFocus();
        await user.keyboard('80');
        await user.type(dialog.getByLabelText('Nilai UTS'), '70');
        await user.type(dialog.getByLabelText('Nilai UAS'), '60');
        expect(dialog.getByText('73.00')).toBeInTheDocument();
        expect(dialog.getByText('AB')).toBeInTheDocument();
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
        await user.selectOptions(dialog.getByLabelText('Pilih susunan komponen'), '0');
        expect(confirm).toHaveBeenCalledOnce();
        expect(dialog.getByLabelText('Nilai UTS')).toHaveValue(70);
        expect(dialog.getByText('72.00')).toBeInTheDocument();
        await user.click(button('Tutup'));
        expect(localStorage.getItem(storageKey)).toBeNull();
    });

    it('previews a course and only applies complete valid results on request', async () => {
        const user = userEvent.setup();
        localStorage.setItem(storageKey, JSON.stringify(legacy));
        mount();
        await user.click(button('Kalkulator nilai'));
        const dialog = within(screen.getByRole('dialog'));
        await user.selectOptions(dialog.getByLabelText('Mata kuliah'), 'c1');
        expect(button('Terapkan ke KHS')).toBeDisabled();
        await user.type(dialog.getByLabelText('Nilai UAS'), '101');
        expect(button('Terapkan ke KHS')).toBeDisabled();
        await user.clear(dialog.getByLabelText('Nilai UAS'));
        await user.type(dialog.getByLabelText('Nilai UAS'), '100');
        expect(dialog.getByText('75.00')).toBeInTheDocument();
        await user.selectOptions(dialog.getByLabelText('Mata kuliah'), '');
        expect(dialog.getByLabelText('Nilai UAS')).toHaveValue(null);
        await user.selectOptions(dialog.getByLabelText('Mata kuliah'), 'c1');
        expect(dialog.getByLabelText('Nilai UAS')).toHaveValue(100);
        expect(localStorage.getItem(storageKey)).toBe(JSON.stringify(legacy));
        await user.click(button('Terapkan ke KHS'));
        expect(sheet().getByText('IPS 4.00')).toBeInTheDocument();
        expect(screen.getByLabelText('Nilai UAS')).toHaveValue(100);
    });

    it('edits credits and grades in the sheet without losing other input modes', async () => {
        const user = userEvent.setup();
        localStorage.setItem(storageKey, JSON.stringify(legacy));
        mount();
        await user.click(button('Kalkulator Uji, Hitung'));
        const sks = sheet().getByLabelText('SKS Uji');
        await user.clear(sks);
        await user.type(sks, '4{Enter}');
        await user.click(button('Angka'));
        expect(sheet().getByText('IPS 0.00')).toBeInTheDocument();
        const value = sheet().getByLabelText('Nilai angka Uji');
        await user.clear(value);
        await user.type(value, '70');
        expect(sheet().getByText('IPS 3.50')).toBeInTheDocument();
        expect(sheet().getByText('14.00')).toBeInTheDocument();
        await user.click(button('Huruf'));
        await user.selectOptions(sheet().getByLabelText('Grade Uji'), 'D');
        expect(sheet().getByText('IPS 1.00')).toBeInTheDocument();
        await user.click(button('Komponen'));
        expect(sheet().getByLabelText('Nilai UTS')).toHaveValue(50);
        expect(sheet().getByText('IPS —')).toBeInTheDocument();
        await user.click(button('Angka'));
        expect(sheet().getByLabelText('Nilai angka Uji')).toHaveValue(70);
    });

    it('creates empty semesters, edits and deletes courses, and switches tabs with the keyboard', async () => {
        const user = userEvent.setup();
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        mount();
        await user.click(button('Tambah semester'));
        await user.click(button('Simpan'));
        expect(sheet().queryByRole('button', { expanded: false })).toBeNull();
        await user.click(button('Tambah mata kuliah'));
        await user.type(screen.getByLabelText('Nama mata kuliah'), 'Uji');
        await user.selectOptions(screen.getByRole('combobox', { name: 'Metode penilaian' }), 'numeric');
        await user.type(screen.getByLabelText(/Nilai akhir/), '0');
        await user.click(button('Simpan'));
        expect(sheet().getByText('IPS 0.00')).toBeInTheDocument();
        await user.click(button('Edit Uji'));
        await user.selectOptions(screen.getByRole('combobox', { name: 'Metode penilaian' }), 'letter');
        await user.selectOptions(screen.getByRole('combobox', { name: 'Nilai huruf' }), 'AB');
        await user.click(button('Simpan'));
        expect(sheet().getByText('IPS 3.50')).toBeInTheDocument();
        await user.click(button('Tambah semester'));
        await user.click(button('Simpan'));
        await user.click(button('Edit semester'));
        await user.clear(screen.getByLabelText('Nama semester'));
        await user.type(screen.getByLabelText('Nama semester'), 'Genap');
        await user.click(button('Simpan'));
        const second = screen.getByRole('tab', { name: 'Genap', selected: true });
        expect(sheet().queryByText('Uji')).toBeNull();
        second.focus();
        await user.keyboard('{ArrowLeft}');
        expect(screen.getByRole('tab', { selected: true })).toHaveFocus();
        await user.click(button('Edit Uji'));
        await user.clear(screen.getByLabelText('Nama mata kuliah'));
        await user.click(button('Batal'));
        await user.click(button('Hapus Uji'));
        expect(sheet().queryByText('Uji')).toBeNull();
        await user.click(button('Edit semester'));
        await user.click(button('Hapus'));
        expect(screen.getByRole('tab')).toHaveTextContent('Genap');
    });

    it('rejects malformed nested imports without overwriting the saved semester', async () => {
        const user = userEvent.setup();
        localStorage.setItem(storageKey, JSON.stringify(legacy));
        mount();
        const invalid = new File(['{"version":1,"semesters":[null]}'], 'data.json', { type: 'application/json' });
        await user.upload(screen.getByLabelText('Berkas GPA'), invalid);
        expect(await screen.findByText(/Gagal mengimpor/)).toBeInTheDocument();
        expect(localStorage.getItem(storageKey)).toBe(JSON.stringify(legacy));
    });
});
