import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';

const SKILL_COLORS = {
    'JavaScript': { color: '#F7DF1E', textColor: '#000000', abbrev: 'JS' },
    'TypeScript': { color: '#3178C6', textColor: '#FFFFFF', abbrev: 'TS' },
    'Python': { color: '#3776AB', textColor: '#FFFFFF', abbrev: 'PY' },
    'React': { color: '#61DAFB', textColor: '#0B1120', abbrev: 'RC' },
    'Vue': { color: '#42B883', textColor: '#FFFFFF', abbrev: 'VU' },
    'Node.js': { color: '#339933', textColor: '#FFFFFF', abbrev: 'ND' },
    'HTML': { color: '#E34F26', textColor: '#FFFFFF', abbrev: 'HT' },
    'CSS': { color: '#1572B6', textColor: '#FFFFFF', abbrev: 'CS' },
    'Tailwind': { color: '#06B6D4', textColor: '#FFFFFF', abbrev: 'TW' },
    'Go': { color: '#00ADD8', textColor: '#FFFFFF', abbrev: 'GO' },
    'Rust': { color: '#CE422B', textColor: '#FFFFFF', abbrev: 'RS' },
    'Java': { color: '#ED8B00', textColor: '#FFFFFF', abbrev: 'JV' },
    'C++': { color: '#00599C', textColor: '#FFFFFF', abbrev: 'C+' },
    'Docker': { color: '#2496ED', textColor: '#FFFFFF', abbrev: 'DK' },
    'Git': { color: '#F05032', textColor: '#FFFFFF', abbrev: 'GT' },
    'Jupyter Notebook': { color: '#F37626', textColor: '#FFFFFF', abbrev: 'JN' },
    'Shell': { color: '#89E051', textColor: '#000000', abbrev: 'SH' },
    'Ruby': { color: '#CC342D', textColor: '#FFFFFF', abbrev: 'RB' },
    'PHP': { color: '#777BB4', textColor: '#FFFFFF', abbrev: 'PH' },
    'Swift': { color: '#FA7343', textColor: '#FFFFFF', abbrev: 'SW' },
    'Kotlin': { color: '#A97BFF', textColor: '#FFFFFF', abbrev: 'KT' },
    'Dart': { color: '#00B4AB', textColor: '#FFFFFF', abbrev: 'DT' },
    'Scala': { color: '#DC322F', textColor: '#FFFFFF', abbrev: 'SC' },
    'R': { color: '#276DC3', textColor: '#FFFFFF', abbrev: 'R' },
    'SCSS': { color: '#CC6699', textColor: '#FFFFFF', abbrev: 'SC' },
    'PyTorch': { color: '#EE4C2C', textColor: '#FFFFFF', abbrev: 'PT' },
    'TensorFlow': { color: '#FF6F00', textColor: '#FFFFFF', abbrev: 'TF' },
    'AWS': { color: '#FF9900', textColor: '#000000', abbrev: 'AW' },
    'Firebase': { color: '#FFCA28', textColor: '#000000', abbrev: 'FB' },
    'MongoDB': { color: '#47A248', textColor: '#FFFFFF', abbrev: 'MG' },
    'PostgreSQL': { color: '#4169E1', textColor: '#FFFFFF', abbrev: 'PG' },
    'MySQL': { color: '#4479A1', textColor: '#FFFFFF', abbrev: 'MY' },
    'Redis': { color: '#DC382D', textColor: '#FFFFFF', abbrev: 'RD' },
    'Kubernetes': { color: '#326CE5', textColor: '#FFFFFF', abbrev: 'K8' },
};

const FALLBACK_COLOR = '#60a5fa';

const deviconMap = {
    "JavaScript": "javascript",
    "TypeScript": "typescript",
    "Python": "python",
    "Java": "java",
    "C": "c",
    "C++": "cplusplus",
    "C#": "csharp",
    "Go": "go",
    "Rust": "rust",
    "Ruby": "ruby",
    "PHP": "php",
    "Swift": "swift",
    "Kotlin": "kotlin",
    "Dart": "dart",
    "Scala": "scala",
    "R": "r",
    "MATLAB": "matlab",
    "Shell": "bash",
    "Bash": "bash",
    "PowerShell": "powershell",
    "HTML": "html5",
    "CSS": "css3",
    "SCSS": "sass",
    "Sass": "sass",
    "Less": "less",
    "React": "react",
    "Vue": "vuejs",
    "Angular": "angularjs",
    "Svelte": "svelte",
    "Node.js": "nodejs",
    "NodeJs": "nodejs",
    "Express": "express",
    "Django": "django",
    "Flask": "flask",
    "FastAPI": "fastapi",
    "Spring": "spring",
    "Laravel": "laravel",
    "Rails": "rails",
    "Docker": "docker",
    "Kubernetes": "kubernetes",
    "Git": "git",
    "GraphQL": "graphql",
    "MongoDB": "mongodb",
    "PostgreSQL": "postgresql",
    "MySQL": "mysql",
    "Redis": "redis",
    "Firebase": "firebase",
    "AWS": "amazonwebservices",
    "GCP": "googlecloud",
    "GoogleCloud": "googlecloud",
    "Azure": "azure",
    "Linux": "linux",
    "Ubuntu": "ubuntu",
    "Electron": "electron",
    "Jupyter Notebook": "jupyter",
    "Lua": "lua",
    "Perl": "perl",
    "Haskell": "haskell",
    "Elixir": "elixir",
    "Clojure": "clojure",
    "Erlang": "erlang",
    "OCaml": "ocaml",
    "F#": "fsharp",
    "Vite": "vitejs",
    "Tailwind": "tailwindcss",
    "Next.js": "nextjs",
    "Nuxt.js": "nuxtjs",
    "PyTorch": "pytorch",
    "TensorFlow": "tensorflow",
    "OpenCV": "opencv",
    "Pandas": "pandas",
    "NumPy": "numpy",
    "Unity": "unity",
    "Godot": "godot",
    "Solidity": "solidity",
    "WebAssembly": "wasm",
    "Zig": "zig",
    "CoffeeScript": "coffeescript",
    "Groovy": "groovy",
    "Scikit-learn": "scikitlearn",
    "Matplotlib": "matplotlib",
    "Plotly": "plotly",
    "Ansible": "ansible",
    "Jenkins": "jenkins",
    "GitHub Actions": "githubactions",
    "Power BI": "microsoftsqlserver",
    "Tableau": "tableau",
    "Seaborn": "python",
    "SQL": "sqlite",
    "Bootstrap": "bootstrap",
    "Webpack": "webpack",
    "Postman": "postman",
    "Figma": "figma",
    "Nginx": "nginx",
    "Elasticsearch": "elasticsearch",
};

/**
 * Category mapping — each skill belongs to a single category so items never appear twice.
 */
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
    'Backend & Runtime': [
        'Node.js', 'NodeJs', 'Express', 'Django', 'Flask', 'FastAPI',
        'Spring', 'Laravel', 'Rails', 'GraphQL', 'REST API'
    ],
    'Data Science & ML': [
        'PyTorch', 'TensorFlow', 'OpenCV', 'Pandas', 'NumPy', 'Jupyter',
        'Scikit-learn', 'Matplotlib', 'Plotly', 'Keras', 'Seaborn',
        'HuggingFace', 'LangChain', 'Power BI', 'Tableau',
        'Jupyter Notebook'
    ],
    'Cloud & DevOps': [
        'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Linux', 'Ubuntu',
        'Git', 'Firebase', 'Ansible', 'Jenkins', 'GitHub Actions',
        'Terraform', 'Nginx', 'Apache', 'GoogleCloud'
    ],
    'Databases': [
        'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'SQLite', 'Cassandra', 'Elasticsearch'
    ],
    'Tools & Design': [
        'Figma', 'Postman', 'Unity', 'Godot'
    ],
};

/**
 * Groups the flat skills array into named categories for the panel.
 * @param {string[]} skills - Flat list of skill names
 * @returns {Record<string, string[]>} Categorized skills
 */
function categorizeSkills(skills) {
    const categorized = {};
    const usedSkills = new Set();

    Object.entries(TECH_CATEGORIES).forEach(([category, categorySkills]) => {
        const matches = skills.filter(s =>
            !usedSkills.has(s) && categorySkills.some(cs => cs.toLowerCase() === s.toLowerCase())
        );
        if (matches.length > 0) {
            categorized[category] = matches;
            matches.forEach(s => usedSkills.add(s));
        }
    });

    const uncategorized = skills.filter(s => !usedSkills.has(s));
    if (uncategorized.length > 0) {
        categorized['Tools & Other'] = uncategorized;
    }

    return categorized;
}

function DevIcon({ slug, name, color, className = 'w-full h-full object-contain p-1' }) {
    const fallbacks = useMemo(() => [
        `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-original.svg`,
        `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-plain.svg`,
        `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-original-wordmark.svg`,
        `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-plain-wordmark.svg`,
        `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}/${slug}-original.svg`,
    ], [slug]);

    const [fallbackIndex, setFallbackIndex] = useState(0);

    const src = fallbackIndex < fallbacks.length ? fallbacks[fallbackIndex] : null;

    if (!src) {
        return (
            <div
                className="w-full h-full rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                style={{ backgroundColor: color + '33', border: `1px solid ${color}66` }}
            >
                {name.slice(0, 2).toUpperCase()}
            </div>
        );
    }

    const WHITE_ICON_SLUGS = ['flask', 'github', 'express', 'fastapi'];
    const needsInvert = WHITE_ICON_SLUGS.includes(slug);

    return (
        <img
            src={src}
            alt={name}
            className={className}
            style={needsInvert ? { filter: 'invert(1) brightness(0.9)' } : {}}
            onError={() => setFallbackIndex((prev) => prev + 1)}
        />
    );
}

function getSkillConfig(name) {
    const base = SKILL_COLORS[name] || {};
    const color = base.color || FALLBACK_COLOR;
    const textColor = base.textColor || '#FFFFFF';
    let abbrev = base.abbrev;

    if (!abbrev && typeof name === 'string' && name.length >= 2) {
        abbrev = name.slice(0, 2).toUpperCase();
    } else if (!abbrev) {
        abbrev = '??';
    }

    return { color, textColor, abbrev };
}

/**
 * Full-screen slide-in panel showing ALL skills grouped by category.
 * @param {{ skills: string[], onClose: () => void }} props
 * @returns {JSX.Element} Slide-in panel
 */
function TechStackPanel({ skills, onClose }) {
    const categorized = useMemo(() => categorizeSkills(skills), [skills]);

    return (
        <>
            <div
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
                onClick={onClose}
            />

            <div
                className="fixed right-0 top-0 h-full w-full max-w-lg bg-[#0d0d14] border-l border-white/10 z-50 flex flex-col shadow-2xl overflow-hidden"
                style={{ animation: 'slideInRight 0.3s ease-out' }}
            >
                <style>{`
                  @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                  }
                `}</style>

                <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center">
                            <svg width="14" height="14" viewBox="0 0 36 36" fill="none">
                                <defs>
                                    <linearGradient id="panel-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#22d3ee" />
                                        <stop offset="100%" stopColor="#a855f7" />
                                    </linearGradient>
                                </defs>
                                <polyline points="10,11 6,18 10,25" stroke="url(#panel-grad)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                                <line x1="15" y1="11" x2="21" y2="25" stroke="url(#panel-grad)" strokeWidth="2.5" strokeLinecap="round" />
                                <polyline points="26,11 30,18 26,25" stroke="url(#panel-grad)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-white font-bold text-lg leading-none">Tech Stack</h2>
                            <p className="text-white/40 text-xs mt-0.5">{skills.length} technologies detected</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all cursor-pointer"
                    >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
                    {Object.entries(categorized).map(([category, items]) => (
                        <div key={category}>
                            <h3 className="text-xs font-bold text-white/40 uppercase tracking-[0.2em] mb-3">
                                {category}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {items.map((skill) => {
                                    const slug = deviconMap[skill] || null;
                                    const { color: pillColor } = getSkillConfig(skill);

                                    return (
                                        <div
                                            key={skill}
                                            className="flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold uppercase tracking-wider cursor-default select-none transition-all duration-200 hover:scale-105"
                                            style={{
                                                backgroundColor: pillColor + '18',
                                                borderColor: pillColor + '50',
                                                color: pillColor,
                                            }}
                                        >
                                            {slug ? (
                                                <div className="w-4 h-4 shrink-0">
                                                    <DevIcon key={slug} slug={slug} name={skill} color={pillColor} className="w-4 h-4 object-contain" />
                                                </div>
                                            ) : (
                                                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: pillColor + '40' }} />
                                            )}
                                            <span>{skill}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

/**
 * Isolated 60fps animation layer so TechStackPanel never re-renders on animation frames.
 */
function OrbitBadges({ badges, centerX, centerY, liveSize }) {
    const [time, setTime] = useState(0);
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const lastTimeRef = useRef(null);
    const frameRef = useRef(null);
    const isHovering = hoveredIndex !== null;

    useEffect(() => {
        if (badges.length === 0) {
            cancelAnimationFrame(frameRef.current);
            lastTimeRef.current = null;
            return;
        }

        const step = (timestamp) => {
            if (lastTimeRef.current == null) lastTimeRef.current = timestamp;
            const delta = (timestamp - lastTimeRef.current) / 1000;
            lastTimeRef.current = timestamp;

            const timeScale = isHovering ? 0.2 : 1.0;
            setTime(prev => prev + delta * timeScale);

            frameRef.current = requestAnimationFrame(step);
        };

        frameRef.current = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frameRef.current);
    }, [badges.length, isHovering]);

    return (
        <>
            {badges.map(item => {
                const angle = time * item.speed + item.phaseShift;
                const x = centerX + Math.cos(angle) * item.radius;
                const y = centerY + Math.sin(angle) * item.radius;
                const isHovered = hoveredIndex === item.index;
                const isInTopHalf = y < liveSize * 0.7;

                return (
                    <button
                        type="button"
                        key={item.index}
                        className="absolute flex items-center justify-center rounded-full bg-gray-950/90 backdrop-blur-md cursor-pointer transition-all duration-300 border border-white/5 z-10"
                        style={{
                            width: `${item.size}px`,
                            height: `${item.size}px`,
                            top: y - (item.size / 2),
                            left: x - (item.size / 2),
                            transform: `scale(${isHovered ? 1.3 : 1})`,
                            boxShadow: isHovered ? `0 0 30px ${item.color}50` : '0 4px 12px rgba(0,0,0,0.5)',
                            borderColor: isHovered ? `${item.color}80` : undefined
                        }}
                        onMouseEnter={() => setHoveredIndex(item.index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                    >
                        <div className="w-full h-full p-2 flex items-center justify-center relative">
                            {item.slug ? (
                                <DevIcon key={item.slug} slug={item.slug} name={item.name} color={item.color} />
                            ) : (
                                <div className="flex flex-col items-center justify-center">
                                    <div className="w-1.5 h-1.5 rounded-full mb-0.5" style={{ backgroundColor: item.color }} />
                                    <span className="text-[7px] font-black uppercase tracking-tighter" style={{ color: item.textColor }}>
                                        {item.abbrev}
                                    </span>
                                </div>
                            )}
                            {isHovered && (
                                <div
                                    className="absolute left-1/2 -translate-x-1/2 px-2 py-1 bg-black/95 border border-white/10 rounded-md text-[10px] font-bold text-white whitespace-nowrap shadow-2xl pointer-events-none z-50"
                                    style={{
                                        ...(isInTopHalf
                                            ? { top: '110%', bottom: 'auto' }
                                            : { bottom: '110%', top: 'auto' }
                                        )
                                    }}
                                >
                                    {item.name}
                                </div>
                            )}
                        </div>
                    </button>
                );
            })}
        </>
    );
}

/**
 * OrbitingSkills — Concentric animated tech stack visualization with expandable drawer.
 * @param {{ skills: string[] }} props - Component props
 * @returns {JSX.Element} Orbiting skills widget
 */
function OrbitingSkills({ skills }) {
    const [showPanel, setShowPanel] = useState(false);
    const containerRef = useRef(null);
    const [dimensions, setDimensions] = useState({ width: 460, height: 460 });

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const measure = () => {
            const rect = el.getBoundingClientRect();
            if (rect.width > 50 && rect.height > 50) {
                setDimensions({ width: rect.width, height: rect.height });
            }
        };

        measure();
        const t = setTimeout(measure, 100);
        const ro = new ResizeObserver(measure);
        ro.observe(el);

        return () => {
            clearTimeout(t);
            ro.disconnect();
        };
    }, []);

    const { width, height } = dimensions;
    const liveSize = Math.min(width, height);
    const CENTER_X = width / 2;
    const CENTER_Y = height / 2;
    const INNER_R = liveSize * 0.24;
    const OUTER_R = liveSize * 0.40;

    const innerSkills = useMemo(() => (skills || []).slice(0, 4), [skills]);
    const outerSkills = useMemo(() => (skills || []).slice(4, 12), [skills]);

    useEffect(() => {
        if (!showPanel) return;
        const onKey = (e) => { if (e.key === 'Escape') setShowPanel(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [showPanel]);

    const badges = useMemo(() => {
        const all = [];
        innerSkills.forEach((name, i) => {
            all.push({
                name,
                radius: INNER_R,
                speed: -0.4,
                phaseShift: (i / (innerSkills.length || 1)) * Math.PI * 2,
                size: Math.max(38, liveSize * 0.08),
                ...getSkillConfig(name),
                slug: deviconMap[name] || null,
                index: all.length
            });
        });
        outerSkills.forEach((name, i) => {
            all.push({
                name,
                radius: OUTER_R,
                speed: 0.18,
                phaseShift: (i / (outerSkills.length || 1)) * Math.PI * 2,
                size: Math.max(44, liveSize * 0.1),
                ...getSkillConfig(name),
                slug: deviconMap[name] || null,
                index: all.length
            });
        });
        return all;
    }, [innerSkills, outerSkills, INNER_R, OUTER_R, liveSize]);

    return (
        <div style={{ width: '100%', height: '100%', minHeight: '460px', position: 'relative', overflow: 'hidden' }}>
            <div
                ref={containerRef}
                style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    minHeight: '460px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                <div className="absolute inset-0 pointer-events-none">
                    <div
                        className="absolute rounded-full"
                        style={{
                            width: INNER_R * 2,
                            height: INNER_R * 2,
                            top: CENTER_Y - INNER_R,
                            left: CENTER_X - INNER_R,
                        }}
                    >
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                background: 'radial-gradient(circle, transparent 30%, rgba(6,182,212,0.15) 70%, rgba(6,182,212,0.3) 100%)',
                                boxShadow: '0 0 60px rgba(6,182,212,0.3), inset 0 0 60px rgba(6,182,212,0.15)',
                                animation: 'pulse 4s ease-in-out infinite',
                            }}
                        />
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                border: '1px solid rgba(6,182,212,0.3)',
                                boxShadow: 'inset 0 0 20px rgba(6,182,212,0.15)',
                            }}
                        />
                    </div>
                    <div
                        className="absolute rounded-full"
                        style={{
                            width: OUTER_R * 2,
                            height: OUTER_R * 2,
                            top: CENTER_Y - OUTER_R,
                            left: CENTER_X - OUTER_R,
                        }}
                    >
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                background: 'radial-gradient(circle, transparent 30%, rgba(147,51,234,0.15) 70%, rgba(147,51,234,0.3) 100%)',
                                boxShadow: '0 0 60px rgba(147,51,234,0.3), inset 0 0 60px rgba(147,51,234,0.15)',
                                animation: 'pulse 4s ease-in-out infinite',
                                animationDelay: '1.5s',
                            }}
                        />
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                border: '1px solid rgba(147,51,234,0.3)',
                                boxShadow: 'inset 0 0 20px rgba(147,51,234,0.15)',
                            }}
                        />
                    </div>
                </div>

                <div
                    onClick={() => setShowPanel(true)}
                    className="rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center relative shadow-2xl z-20 cursor-pointer hover:scale-110 transition-transform duration-300 group"
                    style={{
                        top: CENTER_Y - 32,
                        left: CENTER_X - 32,
                        width: 64,
                        height: 64,
                        position: 'absolute',
                    }}
                    title="View full tech stack"
                >
                    <div className="absolute inset-0 rounded-full bg-cyan-500/30 blur-xl animate-pulse" />
                    <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute inset-0 rounded-full border-2 border-cyan-400/0 group-hover:border-cyan-400/50 transition-all duration-300" />
                    <svg width="24" height="24" viewBox="0 0 36 36" className="relative z-10 transition-transform duration-500">
                        <defs>
                            <linearGradient id="orbiting-skills-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#22d3ee" />
                                <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                        </defs>
                        <polyline points="10,11 6,18 10,25" fill="none" stroke="url(#orbiting-skills-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <line x1="15" y1="11" x2="21" y2="25" stroke="url(#orbiting-skills-gradient)" strokeWidth="2.5" strokeLinecap="round" />
                        <polyline points="26,11 30,18 26,25" fill="none" stroke="url(#orbiting-skills-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>

                <OrbitBadges badges={badges} centerX={CENTER_X} centerY={CENTER_Y} liveSize={liveSize} />
            </div>

            {showPanel && createPortal(
                <TechStackPanel
                    skills={skills || []}
                    onClose={() => setShowPanel(false)}
                />,
                document.body
            )}
        </div>
    );
}

export default OrbitingSkills;
