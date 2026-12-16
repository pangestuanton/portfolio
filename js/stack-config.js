/**
 * @typedef {Object} StackTool
 * @property {string} name
 * @property {string} logo
 * @property {string} [detail]
 */

/**
 * @typedef {Object} StackFlowStage
 * @property {string} name
 * @property {string} role
 * @property {string} logo
 */

/**
 * @typedef {Object} StackConfig
 * @property {{ label: string, note: string, tools: StackTool[] }} techStack
 * @property {{
 *   label: string,
 *   note: string,
 *   primary: { label: string, tools: StackTool[] },
 *   secondary: { label: string, flow: StackFlowStage[] },
 *   supporting: { label: string, tools: StackTool[] }
 * }} aiStack
 */

/** @type {Window & { STACK_CONFIG?: StackConfig }} */
const stackHost = /** @type {Window & { STACK_CONFIG?: StackConfig }} */ (window);

/** @type {StackConfig} */
stackHost.STACK_CONFIG = {
    techStack: {
        label: 'Tech Stack',
        note: 'Languages, frameworks, and tools I use to build.',
        tools: [
            { name: 'JavaScript', logo: 'assets/logos/javascript.svg' },
            { name: 'PHP', logo: 'assets/logos/php.svg' },
            { name: 'Python', logo: 'assets/logos/python.svg' },
            { name: 'C++', logo: 'assets/logos/cplusplus.svg' },
            { name: 'HTML5', logo: 'assets/logos/html5.svg' },
            { name: 'CSS', logo: 'assets/logos/css.svg' },
            { name: 'Laravel', logo: 'assets/logos/laravel.svg' },
            { name: 'Tailwind CSS', logo: 'assets/logos/tailwindcss.svg' },
            { name: 'Bootstrap', logo: 'assets/logos/bootstrap.svg' },
            { name: 'MySQL', logo: 'assets/logos/mysql.svg' },
            { name: 'Git', logo: 'assets/logos/git.svg' },
            { name: 'GitHub', logo: 'assets/logos/github.svg' },
            { name: 'VS Code', logo: 'assets/logos/vscode.svg' },
            { name: 'Figma', logo: 'assets/logos/figma.svg' },
        ],
    },
    aiStack: {
        label: 'AI Development',
        note: 'Coding agents, routing, and supporting tools I use alongside them.',
        primary: {
            label: 'Primary Workflow',
            tools: [
                { name: 'Codex CLI', detail: 'Highest available model', logo: 'assets/logos/openai.svg' },
                { name: 'Antigravity CLI', detail: 'Highest available model', logo: 'assets/logos/antigravity.svg' },
            ],
        },
        secondary: {
            label: 'Secondary Workflow',
            flow: [
                { name: 'OpenCode', role: 'Coding agent', logo: 'assets/logos/opencode.svg' },
                { name: '9Router', role: 'AI gateway', logo: 'assets/logos/9router.svg' },
                { name: 'DeepSeek V4.1 Flash', role: 'Model inference', logo: 'assets/logos/deepseek.svg' },
            ],
        },
        supporting: {
            label: 'Supporting Tools',
            tools: [
                { name: 'MCP', logo: 'assets/logos/modelcontextprotocol.svg' },
                { name: 'Agent Skills', logo: 'assets/logos/agent-skills.svg' },
                { name: 'OpenRouter', logo: 'assets/logos/openrouter.svg' },
                { name: 'Hermes Agent', logo: 'assets/logos/hermes-agent.png' },
            ],
        },
    },
};
