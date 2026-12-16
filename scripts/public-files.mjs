// Every page is public now. This allowlist still guards against accidentally
// publishing source-only files (docs, tests, config, secrets). It is the single
// source of truth for both the production build and the local dev server.
export const publicFiles = [
    'index.html', 'favicon.svg', 'googlea78a7b5bdba3fd8d.html',
    'robots.txt', 'sitemap.xml', 'site.webmanifest',
    'css/tokens.css', 'css/styles.css', 'css/interactions.css',
    'js/config.js', 'js/script.js', 'js/stack-config.js', 'js/stack.js',
    'js/vendor/OrbitControls.js', 'js/vendor/three.module.min.js',
    'js/workspace/build.js', 'js/workspace/canvas-texture.js', 'js/workspace/character.js',
    'js/workspace/character-animation.js', 'js/workspace/lighting.js', 'js/workspace/material-maps.js',
    'js/workspace/palette.js', 'js/workspace/scene-camera.js', 'js/workspace/scene-lifecycle.js',
    'js/workspace/textures.js', 'js/workspace/voxel.js', 'js/workspace/workspace.js',
    'love/index.html', 'love/app.js', 'love/moments-data.js', 'love/moments.json', 'love/style.css',
    'schedule/index.html', 'schedule/styles.css',
    'schedule/study/study.mjs', 'schedule/study/controller.mjs', 'schedule/study/build.mjs',
    'schedule/study/characters.mjs', 'schedule/study/textures.mjs', 'schedule/study/palette.mjs',
    'assets/profile.jpg',
    'assets/logos/9router.svg', 'assets/logos/agent-skills.svg', 'assets/logos/antigravity.svg',
    'assets/logos/bootstrap.svg', 'assets/logos/cplusplus.svg', 'assets/logos/css.svg',
    'assets/logos/deepseek.svg', 'assets/logos/figma.svg', 'assets/logos/git.svg',
    'assets/logos/github.svg', 'assets/logos/hermes-agent.png', 'assets/logos/html5.svg',
    'assets/logos/javascript.svg', 'assets/logos/laravel.svg', 'assets/logos/lmstudio.svg',
    'assets/logos/modelcontextprotocol.svg', 'assets/logos/mysql.svg', 'assets/logos/ollama.svg',
    'assets/logos/openai.svg', 'assets/logos/opencode.svg', 'assets/logos/openrouter.svg',
    'assets/logos/php.svg', 'assets/logos/python.svg', 'assets/logos/tailwindcss.svg',
    'assets/logos/vscode.svg',
    'assets/moments/graduate.jpg', 'assets/schedule/anton-aura.webp',
];
