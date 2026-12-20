import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
    achievements, education, organizations, profile, projects, technicalSkills, type ExperienceEntry,
} from '../src/data/portfolio.ts';

const escapes: Record<string, string> = {
    '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '$': '\\$', '&': '\\&', '#': '\\#',
    '%': '\\%', '_': '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}',
};

export function escapeTex(value: string): string {
    return value.replace(/\s+/g, ' ').replace(/[\\{}$&#%_^~]/g, char => escapes[char]);
}

function command(name: string, ...values: string[]) {
    return '\\' + name + values.map(value => '{' + escapeTex(value) + '}').join('');
}

function role(entry: ExperienceEntry) {
    return command('cvRole', entry.title, entry.date, entry.role, entry.description);
}

function link(url: string) {
    return command('href', url, url.replace(/^https:\/\/(www\.)?/, ''));
}

export function renderData(): string {
    const fields = {
        Name: escapeTex(profile.name),
        Headline: escapeTex(profile.role),
        Summary: escapeTex(profile.summary),
        Location: escapeTex(profile.location),
        Email: command('href', 'mailto:' + profile.email, profile.email),
        Website: link(profile.website),
        Github: link(profile.github),
        Linkedin: link(profile.linkedin),
        Education: education.map(item => command('cvEntry', item.school, item.date, item.program)).join('\n'),
        Skills: technicalSkills.map(({ group, tools }) => command('cvSkill', group, tools.map(t => t.name).join(', '))).join('\n'),
        Projects: projects.map(item => command('cvProject', item.url, item.title, item.stack, item.description)).join('\n'),
        Experience: organizations.map(role).join('\n'),
        Achievements: achievements.map(role).join('\n'),
    };
    return Object.entries(fields).map(([key, value]) => '\\newcommand{\\cv' + key + '}{' + value + '}').join('\n');
}

export function compileResume(): Buffer {
    const dir = mkdtempSync(join(tmpdir(), 'portfolio-cv-'));
    try {
        copyFileSync('cv/template.tex', join(dir, 'resume.tex'));
        writeFileSync(join(dir, 'data.tex'), renderData());
        execFileSync('pdflatex', ['-no-shell-escape', '-interaction=nonstopmode', '-halt-on-error', 'resume.tex'], {
            cwd: dir,
            timeout: 30_000,
            stdio: 'pipe',
        });
        return readFileSync(join(dir, 'resume.pdf'));
    } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            throw new Error('Install pdfLaTeX before generating the resume. See docs/resume.md.', { cause: error });
        }
        if (error instanceof Error && 'stdout' in error) {
            throw new Error(String(error.stdout).slice(-1500), { cause: error });
        }
        throw error;
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}
