/** Public information shared by the landing page, resume and LaTeX generator. */
const introduction = 'I build practical web applications and automation systems.';
const studies = 'I currently study Informatics Engineering at ITERA while working on projects and campus initiatives.';

export const profile = {
    name: 'Pangestu Anton Widodo',
    shortName: 'Pangestu Anton',
    role: 'Informatics student & software developer',
    introduction,
    studies,
    summary: `${introduction} ${studies}`,
    location: 'Lampung, Indonesia',
    email: 'pangestuanton44@gmail.com',
    website: 'https://antonique.web.id',
    github: 'https://github.com/pangestuanton',
    linkedin: 'https://www.linkedin.com/in/pangestuanton',
    instagram: 'https://www.instagram.com/pangestuanton_',
};

export const education = [
    {
        school: 'Institut Teknologi Sumatera',
        date: '2025 - present',
        program: 'Bachelor of Informatics Engineering',
        shortProgram: 'Informatics Engineering, ITERA',
        url: 'https://if.itera.ac.id',
        focus: 'Web, software, AI',
        status: 'Active student',
    },
    {
        school: 'SMA Negeri 1 Sumberejo',
        date: '2022 - 2025',
        program: 'Focused on science and technology learning through the Merdeka curriculum.',
    },
];

export const technicalSkills = [
    { group: 'Languages', tools: [
        { name: 'TypeScript', logo: '/assets/logos/typescript.svg' },
        { name: 'JavaScript', logo: '/assets/logos/javascript.svg' },
        { name: 'PHP', logo: '/assets/logos/php.svg' },
        { name: 'Python', logo: '/assets/logos/python.svg' },
        { name: 'C++', logo: '/assets/logos/cplusplus.svg' },
    ] },
    { group: 'Web development', tools: [
        { name: 'React', logo: '/assets/logos/react.svg' },
        { name: 'Next.js', logo: '/assets/logos/nextdotjs.svg' },
        { name: 'Laravel', logo: '/assets/logos/laravel.svg' },
        { name: 'Tailwind CSS', logo: '/assets/logos/tailwindcss.svg' },
        { name: 'Bootstrap', logo: '/assets/logos/bootstrap.svg' },
        { name: 'Three.js', logo: '/assets/logos/threedotjs.svg' },
        { name: 'HTML5', logo: '/assets/logos/html5.svg' },
        { name: 'CSS', logo: '/assets/logos/css.svg' },
    ] },
    { group: 'Database and tools', tools: [
        { name: 'MySQL', logo: '/assets/logos/mysql.svg' },
        { name: 'Supabase', logo: '/assets/logos/supabase.svg' },
        { name: 'Node.js', logo: '/assets/logos/nodedotjs.svg' },
        { name: 'Vite', logo: '/assets/logos/vite.svg' },
        { name: 'Git', logo: '/assets/logos/git.svg' },
        { name: 'GitHub', logo: '/assets/logos/github.svg' },
        { name: 'VS Code', logo: '/assets/logos/vscode.svg' },
        { name: 'Figma', logo: '/assets/logos/figma.svg' },
    ] },
];

export const projects = [
    {
        title: 'SplitBill',
        stack: 'Next.js, TypeScript, Tailwind CSS, Supabase',
        url: `${profile.github}/splitbill`,
        description: 'Splits shared expenses by item, reads receipts and calculates how much each group member owes.',
    },
    {
        title: 'GeoVerse',
        stack: 'Next.js, TypeScript, Supabase, Tailwind CSS',
        url: `${profile.github}/geoverse`,
        description: 'Environmental education platform for geothermal literacy and green action logging, with points, badges, and an AI learning assistant.',
    },
    {
        title: 'Personal Portfolio',
        stack: 'React, TypeScript, Three.js, Vite',
        url: `${profile.github}/portfolio`,
        description: 'Combines an interactive 3D workspace with a LaTeX resume generated from the site’s data.',
    },
];

export const resumePath = '/resume.pdf';
export const resumeFilename = `CV ATS Friendly - ${profile.shortName}.pdf`;

export interface ExperienceEntry {
    date: string;
    category: string;
    title: string;
    role: string;
    description: string;
    tags: string[];
}

export const experienceEntries: ExperienceEntry[] = [
    {
        date: 'Jul - Aug 2026',
        category: 'Technology',
        title: 'PPLK ITERA 2026',
        role: 'Front-End Staff · IMTEK Division',
        description: 'Built the event website interface, adapted the layout for mobile devices, and coordinated with the technology team throughout development.',
        tags: ['Front-end', 'Responsive UI', 'Teamwork'],
    },
    {
        date: 'Dec 2025 - Jan 2026',
        category: 'Leadership',
        title: 'Expo GENSIP 2026',
        role: 'Event Chair / Project Manager',
        description: 'Led campus promotion, assigned responsibilities and tracked the event team’s progress.',
        tags: ['Project planning', 'Coordination'],
    },
    {
        date: 'Apr 2025 - present',
        category: 'Organization',
        title: 'HMIF ITERA',
        role: 'Member of the Informatics Student Association',
        description: 'Participate in association programs that develop discipline, communication, teamwork, and organizational responsibility.',
        tags: ['Organization', 'Communication'],
    },
    {
        date: 'Jul 2024',
        category: 'Achievement',
        title: 'Olimpiade Sains Nasional',
        role: 'Second Place in Informatics at the Regency Level',
        description: 'Advanced from the Tanggamus Regency competition to the provincial round in Lampung.',
        tags: ['Informatics', 'Problem solving'],
    },
    {
        date: 'Dec 2023 - Dec 2024',
        category: 'Organization',
        title: 'Ambalan Sukanda Laksma',
        role: 'Customary Leader · Scout Movement',
        description: 'Led customary ceremonies, maintained activity procedures, and supported members in developing discipline and character.',
        tags: ['Leadership', 'Scouting'],
    },
];

export const organizations = experienceEntries.filter(entry => entry.category !== 'Achievement');
export const achievements = experienceEntries.filter(entry => entry.category === 'Achievement');
