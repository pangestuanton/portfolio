export interface NavItem {
    id: string;
    label: string;
}

export const navItems: NavItem[] = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Stack' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
];

export interface ExperienceEntry {
    index: string;
    date: string;
    category: string;
    title: string;
    role: string;
    description: string;
    tags: string[];
}

export const experienceEntries: ExperienceEntry[] = [
    {
        index: '01',
        date: 'Jul - Aug 2026',
        category: 'Technology',
        title: 'PPLK ITERA 2026',
        role: 'Front-End Staff · IMTEK Division',
        description: 'Built the event website interface, adapted the layout for mobile devices, and coordinated with the technology team throughout development.',
        tags: ['Front-end', 'Responsive UI', 'Teamwork'],
    },
    {
        index: '02',
        date: 'Dec 2025 - Jan 2026',
        category: 'Leadership',
        title: 'Expo GENSIP 2026',
        role: 'Event Chair / Project Manager',
        description: "Planned the event, assigned responsibilities, tracked the team's work, and led the campus promotion program.",
        tags: ['Project planning', 'Coordination'],
    },
    {
        index: '03',
        date: 'Apr 2025 - present',
        category: 'Organization',
        title: 'HMIF ITERA',
        role: 'Member of the Informatics Student Association',
        description: 'Participate in association programs that develop discipline, communication, teamwork, and organizational responsibility.',
        tags: ['Organization', 'Communication'],
    },
    {
        index: '04',
        date: 'Jul 2024',
        category: 'Achievement',
        title: 'Olimpiade Sains Nasional',
        role: 'Second Place in Informatics at the Regency Level',
        description: 'Placed second in Informatics in Tanggamus Regency and advanced to the provincial round in Lampung.',
        tags: ['Informatics', 'Problem solving'],
    },
    {
        index: '05',
        date: 'Dec 2023 - Dec 2024',
        category: 'Organization',
        title: 'Ambalan Sukanda Laksma',
        role: 'Customary Leader · Scout Movement',
        description: 'Led customary ceremonies, maintained activity procedures, and supported members in developing discipline and character.',
        tags: ['Leadership', 'Scouting'],
    },
];
