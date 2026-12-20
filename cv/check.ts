import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { education, experienceEntries, profile, projects, resumePath, technicalSkills } from '../src/data/portfolio.ts';

const pdf = 'dist' + resumePath;
const normalize = (value: string) => value.normalize('NFKC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
const text = normalize(execFileSync('pdftotext', ['-enc', 'UTF-8', pdf, '-'], { encoding: 'utf8' }));
const headings = [profile.name, 'Education', 'Technical Skills', 'Projects', 'Organizational Experience', 'Achievements'];
let position = -1;
for (const heading of headings) {
    const next = text.indexOf(normalize(heading), position + 1);
    assert.ok(next > position, `Missing or out of order in PDF: ${heading}`);
    position = next;
}

const expected = [
    profile.location, profile.email, profile.role, profile.summary,
    ...education.flatMap(item => [item.school, item.program, item.date]),
    ...technicalSkills.flatMap(group => group.tools.map(tool => tool.name)),
    ...projects.flatMap(item => [item.title, item.stack, item.description]),
    ...experienceEntries.flatMap(item => [item.title, item.role, item.description, item.date]),
];
for (const value of expected) {
    assert.ok(text.includes(normalize(value)), `Missing or unreadable PDF content: ${value}`);
}

const links = execFileSync('pdfinfo', ['-url', pdf], { encoding: 'utf8' }).trim().split(/\s+/);
for (const url of ['mailto:' + profile.email, profile.website, profile.github, profile.linkedin, ...projects.map(p => p.url)]) {
    assert.ok(links.includes(url), 'Missing PDF link: ' + url);
}

const fonts = execFileSync('pdffonts', [pdf], { encoding: 'utf8' }).trim().split('\n').slice(2);
assert.ok(fonts.length > 0 && fonts.every(font => /yes\s+(yes|no)\s+yes\s+\d+\s+\d+$/.test(font)),
    'Every PDF font must be embedded and have a Unicode map.');
console.log('Verified PDF reading order, portfolio data, links and embedded Unicode fonts.');
