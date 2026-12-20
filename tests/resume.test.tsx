import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App';
import { ThemeProvider } from '../src/lib/theme';
import { education, experienceEntries, profile, projects, resumePath, technicalSkills } from '../src/data/portfolio';
import { escapeTex, renderData } from '../cv/generate';

function renderRoute(path: string) {
    return render(<ThemeProvider><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></ThemeProvider>);
}

describe('shared web and PDF resume', () => {
    it('places the direct PDF download next to View projects and links to the accessible preview', async () => {
        const user = userEvent.setup();
        renderRoute('/');
        const view = screen.getByRole('link', { name: 'View projects' });
        const download = screen.getByRole('link', { name: 'Download CV' });
        expect(view.nextElementSibling).toBe(download);
        expect(download).toHaveAttribute('href', resumePath);
        expect(download).toHaveAttribute('download', 'CV ATS Friendly - Pangestu Anton.pdf');
        for (const project of projects) {
            expect(screen.getByRole('link', { name: project.title })).toHaveAttribute('href', project.url);
        }
        await user.click(screen.getByRole('link', { name: 'Resume' }));
        expect(document.title).toBe(`Resume - ${profile.name}`);
        expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', profile.website + '/resume');
        expect(screen.getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', resumePath);
        expect(screen.getByRole('link', { name: 'Download CV' })).toHaveAttribute('download', 'CV ATS Friendly - Pangestu Anton.pdf');
        expect(screen.getByRole('link', { name: 'Open PDF' })).toHaveAttribute('href', resumePath);
        await user.click(screen.getByRole('button', { name: 'Use dark theme' }));
        await user.click(screen.getByRole('link', { name: 'Portfolio' }));
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    });

    it('renders the same entries in the preview and LaTeX data', () => {
        renderRoute('/resume');
        const article = screen.getByRole('article');
        const sheet = within(article);
        expect(sheet.getByRole('heading', { level: 1 })).toHaveAccessibleName(profile.name);
        const tex = renderData();
        const fields = [
            profile.name, profile.email, profile.summary, profile.role,
            ...education.map(item => item.school),
            ...technicalSkills.flatMap(group => group.tools.map(tool => tool.name)),
            ...projects.map(project => project.title),
            ...experienceEntries.flatMap(entry => [entry.title, entry.description]),
        ];
        for (const field of fields) {
            expect(article.textContent).toContain(field);
            expect(tex).toContain(escapeTex(field));
        }
        expect(sheet.getByRole('heading', { name: 'Achievements' })).toBeInTheDocument();
        expect(sheet.getByRole('heading', { name: 'Organizational Experience' })).toBeInTheDocument();
    });

    it('treats TeX metacharacters and commands in content as literal text', () => {
        expect(escapeTex('R&D 90% #1_cost $5')).toBe('R\\&D 90\\% \\#1\\_cost \\$5');
        expect(escapeTex('\\input{file} ~ ^')).toBe('\\textbackslash{}input\\{file\\} \\textasciitilde{} \\textasciicircum{}');
    });
});
