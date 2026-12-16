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

document.addEventListener('DOMContentLoaded', () => {
    const host = /** @type {Window & { STACK_CONFIG?: StackConfig }} */ (window);
    const config = host.STACK_CONFIG;
    const mount = document.getElementById('stackLayout');
    if (!config || !mount) return;

    /**
     * @template {keyof HTMLElementTagNameMap} K
     * @param {K} tag
     * @param {string} [className]
     * @returns {HTMLElementTagNameMap[K]}
     */
    const create = (tag, className = '') => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        return node;
    };

    /** @param {string} path @returns {HTMLSpanElement} */
    const createLogo = (path) => {
        const wrap = create('span', 'stack-logo');
        const image = create('img');
        image.src = path;
        image.alt = '';
        image.width = 24;
        image.height = 24;
        image.loading = 'lazy';
        image.decoding = 'async';
        wrap.append(image);
        return wrap;
    };

    /**
     * @param {string} title
     * @param {string} note
     * @param {string} headingId
     * @returns {HTMLElement}
     */
    const createPanelHeader = (title, note, headingId) => {
        const header = create('header', 'stack-panel-header');
        const heading = create('h3');
        heading.id = headingId;
        heading.textContent = title;
        const description = create('p', 'stack-panel-note');
        description.textContent = note;
        header.append(heading, description);
        return header;
    };

    /**
     * @param {StackTool[]} tools
     * @returns {HTMLUListElement}
     */
    const createChipList = (tools) => {
        const list = create('ul', 'tag-list stack-tags');
        tools.forEach(tool => {
            const item = create('li');
            item.append(createLogo(tool.logo));
            const name = create('span');
            name.textContent = tool.name;
            item.append(name);
            list.append(item);
        });
        return list;
    };

    /** @param {string} label @returns {HTMLHeadingElement} */
    const createWorkflowTitle = (label) => {
        const heading = create('h4', 'section-label');
        heading.textContent = label;
        return heading;
    };

    const techPanel = create('section', 'stack-panel stack-tech');
    techPanel.setAttribute('aria-labelledby', 'stackTechTitle');
    techPanel.append(
        createPanelHeader(config.techStack.label, config.techStack.note, 'stackTechTitle'),
        createChipList(config.techStack.tools),
    );

    const aiPanel = create('section', 'stack-panel stack-ai');
    aiPanel.setAttribute('aria-labelledby', 'stackAiTitle');
    aiPanel.append(createPanelHeader(config.aiStack.label, config.aiStack.note, 'stackAiTitle'));

    const workflowGrid = create('div', 'workflow-grid');

    const primary = create('article', 'workflow-card workflow-primary');
    primary.append(createWorkflowTitle(config.aiStack.primary.label));
    const primaryTools = create('div', 'primary-tools');
    config.aiStack.primary.tools.forEach(tool => {
        const item = create('div', 'primary-tool');
        item.append(createLogo(tool.logo));
        const copy = create('div', 'primary-tool-copy');
        const name = create('strong');
        name.textContent = tool.name;
        const detail = create('span');
        detail.textContent = tool.detail || '';
        copy.append(name, detail);
        item.append(copy);
        primaryTools.append(item);
    });
    primary.append(primaryTools);

    const secondary = create('article', 'workflow-card workflow-secondary');
    secondary.append(createWorkflowTitle(config.aiStack.secondary.label));
    const flow = create('ol', 'workflow-flow');
    flow.setAttribute('aria-label', config.aiStack.secondary.flow.map(stage => stage.name).join(' → '));
    config.aiStack.secondary.flow.forEach((stage, index) => {
        if (index > 0) {
            const arrow = create('li', 'workflow-arrow');
            arrow.setAttribute('aria-hidden', 'true');
            const icon = create('i');
            icon.dataset.lucide = 'arrow-right';
            arrow.append(icon);
            flow.append(arrow);
        }
        const node = create('li', 'flow-node');
        node.append(createLogo(stage.logo));
        const copy = create('div', 'flow-node-copy');
        const name = create('strong');
        name.textContent = stage.name;
        const role = create('span');
        role.textContent = stage.role;
        copy.append(name, role);
        node.append(copy);
        flow.append(node);
    });
    secondary.append(flow);

    const supporting = create('article', 'workflow-card workflow-supporting');
    supporting.append(
        createWorkflowTitle(config.aiStack.supporting.label),
        createChipList(config.aiStack.supporting.tools),
    );

    workflowGrid.append(primary, secondary, supporting);
    aiPanel.append(workflowGrid);
    mount.replaceChildren(techPanel, aiPanel);
});
