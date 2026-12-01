import { useMemo, useState } from 'react';

const deviconMap = {
    'JavaScript': 'javascript',
    'TypeScript': 'typescript',
    'Python': 'python',
    'Java': 'java',
    'C': 'c',
    'C++': 'cplusplus',
    'C#': 'csharp',
    'Go': 'go',
    'Rust': 'rust',
    'Ruby': 'ruby',
    'PHP': 'php',
    'Swift': 'swift',
    'Kotlin': 'kotlin',
    'Dart': 'dart',
    'Scala': 'scala',
    'R': 'r',
    'MATLAB': 'matlab',
    'Shell': 'bash',
    'Bash': 'bash',
    'PowerShell': 'powershell',
    'HTML': 'html5',
    'CSS': 'css3',
    'SCSS': 'sass',
    'Sass': 'sass',
    'Less': 'less',
    'React': 'react',
    'Vue': 'vuejs',
    'Angular': 'angularjs',
    'Svelte': 'svelte',
    'Node.js': 'nodejs',
    'NodeJs': 'nodejs',
    'Express': 'express',
    'Django': 'django',
    'Flask': 'flask',
    'FastAPI': 'fastapi',
    'Spring': 'spring',
    'Laravel': 'laravel',
    'Rails': 'rails',
    'Docker': 'docker',
    'Kubernetes': 'kubernetes',
    'Git': 'git',
    'GraphQL': 'graphql',
    'MongoDB': 'mongodb',
    'PostgreSQL': 'postgresql',
    'MySQL': 'mysql',
    'Redis': 'redis',
    'Firebase': 'firebase',
    'Supabase': 'supabase',
    'AWS': 'amazonwebservices',
    'GCP': 'googlecloud',
    'GoogleCloud': 'googlecloud',
    'Azure': 'azure',
    'Linux': 'linux',
    'Ubuntu': 'ubuntu',
    'Electron': 'electron',
    'Jupyter Notebook': 'jupyter',
    'Lua': 'lua',
    'Perl': 'perl',
    'Haskell': 'haskell',
    'Elixir': 'elixir',
    'Clojure': 'clojure',
    'Erlang': 'erlang',
    'OCaml': 'ocaml',
    'F#': 'fsharp',
    'Vite': 'vitejs',
    'Tailwind': 'tailwindcss',
    'Next.js': 'nextjs',
    'Nuxt.js': 'nuxtjs',
    'PyTorch': 'pytorch',
    'TensorFlow': 'tensorflow',
    'OpenCV': 'opencv',
    'Pandas': 'pandas',
    'NumPy': 'numpy',
    'Unity': 'unity',
    'Godot': 'godot',
    'Solidity': 'solidity',
    'WebAssembly': 'wasm',
    'Zig': 'zig',
    'CoffeeScript': 'coffeescript',
    'Groovy': 'groovy',
    'Scikit-learn': 'scikitlearn',
    'Matplotlib': 'matplotlib',
    'Plotly': 'plotly',
    'Ansible': 'ansible',
    'Jenkins': 'jenkins',
    'GitHub Actions': 'githubactions',
    'Power BI': 'microsoftsqlserver',
    'Tableau': 'tableau',
    'Seaborn': 'python',
    'SQL': 'sqlite',
    'Bootstrap': 'bootstrap',
    'Webpack': 'webpack',
    'Postman': 'postman',
    'Figma': 'figma',
    'Nginx': 'nginx',
    'Elasticsearch': 'elasticsearch',
};

const TECH_CATEGORIES = {
    'Languages': [
        'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'C', 'Go',
        'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Dart', 'Scala', 'R',
        'MATLAB', 'Shell', 'Bash', 'PowerShell', 'Lua', 'Perl', 'Haskell',
        'Elixir', 'Clojure', 'Erlang', 'OCaml', 'F#', 'Groovy', 'Zig',
        'CoffeeScript', 'WebAssembly', 'Solidity', 'SQL'
    ],
    'Frontend': [
        'HTML', 'CSS', 'SCSS', 'Sass', 'Less', 'React', 'Vue', 'Angular',
        'Svelte', 'Next.js', 'Nuxt.js', 'Tailwind', 'Bootstrap', 'Vite',
        'Webpack', 'Electron'
    ],
    'Backend & APIs': [
        'Node.js', 'NodeJs', 'Express', 'Django', 'Flask', 'FastAPI',
        'Spring', 'Laravel', 'Rails', 'GraphQL', 'REST API'
    ],
    'Data & ML': [
        'PyTorch', 'TensorFlow', 'OpenCV', 'Pandas', 'NumPy', 'Jupyter',
        'Scikit-learn', 'Matplotlib', 'Plotly', 'Keras', 'Seaborn',
        'HuggingFace', 'LangChain', 'Power BI', 'Tableau', 'Jupyter Notebook'
    ],
    'Cloud & DevOps': [
        'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Linux', 'Ubuntu',
        'Git', 'Ansible', 'Jenkins', 'GitHub Actions', 'Terraform', 'Nginx',
        'Apache', 'GoogleCloud'
    ],
    'Databases & BaaS': [
        'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'SQLite', 'Cassandra',
        'Elasticsearch', 'Firebase', 'Supabase'
    ],
    'Tools & Engines': [
        'Figma', 'Postman', 'Unity', 'Godot'
    ],
};

const WHITE_ICON_SLUGS = ['flask', 'github', 'express', 'fastapi', 'nextjs'];

/**
 * Groups flat skills into distinct categories without duplicating any skill across groups.
 * @param {string[]} skills - Flat list of detected technologies
 * @returns {Record<string, string[]>} Categorized skill map
 */
function categorizeSkills(skills) {
    const categorized = {};
    const used = new Set();

    Object.entries(TECH_CATEGORIES).forEach(([category, members]) => {
        const matches = skills.filter((s) =>
            !used.has(s) && members.some((m) => m.toLowerCase() === s.toLowerCase())
        );
        if (matches.length > 0) {
            categorized[category] = matches;
            matches.forEach((s) => used.add(s));
        }
    });

    const other = skills.filter((s) => !used.has(s));
    if (other.length > 0) {
        categorized['Other'] = other;
    }

    return categorized;
}

/**
 * Renders a Devicon SVG with fallback variants and a clean monogram fallback.
 * @param {{ slug: string|null, name: string }} props - Icon props
 * @returns {JSX.Element} Skill icon
 */
function SkillIcon({ slug, name }) {
    const fallbacks = useMemo(() => {
        if (!slug) return [];
        return [
            `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-original.svg`,
            `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-plain.svg`,
        ];
    }, [slug]);

    const [idx, setIdx] = useState(0);
    const src = idx < fallbacks.length ? fallbacks[idx] : null;

    if (!src) {
        return (
            <span className="w-4 h-4 rounded bg-zinc-800 border border-zinc-700 text-[9px] font-mono font-bold text-zinc-300 flex items-center justify-center shrink-0">
                {name.slice(0, 2).toUpperCase()}
            </span>
        );
    }

    return (
        <img
            src={src}
            alt=""
            aria-hidden="true"
            className="w-4 h-4 object-contain shrink-0"
            style={WHITE_ICON_SLUGS.includes(slug) ? { filter: 'invert(1) brightness(0.9)' } : undefined}
            onError={() => setIdx((prev) => prev + 1)}
        />
    );
}

/**
 * TechStackGrid — Categorized, immediately scannable matrix of all detected technologies.
 * Replaces the 60fps OrbitingSkills animation so every skill is visible at a glance.
 * @param {{ skills?: string[] }} props - Component props
 * @returns {JSX.Element} Categorized tech stack grid
 */
function TechStackGrid({ skills = [] }) {
    const grouped = useMemo(() => categorizeSkills(skills), [skills]);

    if (!skills || skills.length === 0) {
        return (
            <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800 text-sm text-zinc-500">
                No technologies detected yet.
            </div>
        );
    }

    return (
        <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-5">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                    Tech Stack ({skills.length})
                </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {Object.entries(grouped).map(([category, items]) => (
                    <div key={category} className="space-y-2">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                            {category}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {items.map((skill) => {
                                const slug = deviconMap[skill] || null;
                                return (
                                    <span
                                        key={skill}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-200"
                                    >
                                        <SkillIcon key={slug || skill} slug={slug} name={skill} />
                                        <span>{skill}</span>
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default TechStackGrid;
