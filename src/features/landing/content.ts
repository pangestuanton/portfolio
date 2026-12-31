import { FolderGit2, Play, type LucideIcon } from 'lucide-react';
import { profile } from '../../data/portfolio';

export const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Stack' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
] as const;

interface FeaturedProject {
    title: string;
    description: string;
    url: string;
    action: string;
    icon: LucideIcon;
    cover?: string;
}

export const featuredProjects: FeaturedProject[] = [
    {
        title: '404: Logic Not Found',
        cover: '/assets/project/qc.jpg',
        description: 'Automated short-form coding and tech content channel on TikTok.',
        url: 'https://www.tiktok.com/@404_logic_not',
        action: 'Visit TikTok',
        icon: Play,
    },
    {
        title: 'GitHub Repositories',
        description: 'Web applications, automation tools, and learning projects at github.com/pangestuanton.',
        url: profile.github,
        action: 'View GitHub',
        icon: FolderGit2,
    },
];
