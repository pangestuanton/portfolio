import { technicalSkills } from '../../data/portfolio';

export interface StackTool {
    name: string;
    logo: string;
    detail?: string;
}

export interface StackFlowStage {
    name: string;
    role: string;
    logo: string;
}

export interface StackConfig {
    techStack: {
        label: string;
        note: string;
        groups: { label: string; tools: StackTool[] }[];
    };
    aiStack: {
        label: string;
        note: string;
        primary: { label: string; tools: StackTool[] };
        secondary: { label: string; flow: StackFlowStage[] };
        supporting: { label: string; tools: StackTool[] };
    };
}

// The résumé groups web languages and databases differently.
const tools = technicalSkills.flatMap(group => group.tools);
const languages = ['TypeScript', 'JavaScript', 'PHP', 'Python', 'C++', 'HTML5', 'CSS'];
const utilities = ['Vite', 'Git', 'GitHub', 'VS Code', 'Figma'];

export const stackConfig: StackConfig = {
    techStack: {
        label: 'Tech Stack',
        note: 'TypeScript-first languages, frameworks, and tools I build with.',
        groups: [
            { label: 'Languages', tools: tools.filter(tool => languages.includes(tool.name)) },
            { label: 'Web & Database', tools: tools.filter(tool => !languages.includes(tool.name) && !utilities.includes(tool.name)) },
            { label: 'Tools', tools: tools.filter(tool => utilities.includes(tool.name)) },
        ],
    },
    aiStack: {
        label: 'AI Development',
        note: 'Coding agents, routing, and supporting tools I use alongside them.',
        primary: {
            label: 'Primary Workflow',
            tools: [
                { name: 'Codex CLI', detail: 'Highest available model', logo: '/assets/logos/openai.svg' },
                { name: 'Antigravity CLI', detail: 'Highest available model', logo: '/assets/logos/antigravity.svg' },
            ],
        },
        secondary: {
            label: 'Secondary Workflow',
            flow: [
                { name: 'OpenCode', role: 'Coding agent', logo: '/assets/logos/opencode.svg' },
                { name: '9Router', role: 'AI gateway', logo: '/assets/logos/9router.svg' },
                { name: 'DeepSeek V4.1 Flash', role: 'Model inference', logo: '/assets/logos/deepseek.svg' },
            ],
        },
        supporting: {
            label: 'Supporting Tools',
            tools: [
                { name: 'MCP', logo: '/assets/logos/modelcontextprotocol.svg' },
                { name: 'Agent Skills', logo: '/assets/logos/agent-skills.svg' },
                { name: 'OpenRouter', logo: '/assets/logos/openrouter.svg' },
                { name: 'Hermes Agent', logo: '/assets/logos/hermes-agent.png' },
            ],
        },
    },
};
