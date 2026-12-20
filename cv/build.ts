import { mkdirSync, writeFileSync } from 'node:fs';
import { compileResume } from './generate.ts';
import { resumePath } from '../src/data/portfolio.ts';

const pdf = compileResume();
mkdirSync('dist', { recursive: true });
writeFileSync('dist' + resumePath, pdf);
console.log('Generated dist' + resumePath);
