import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    ArrowRight,
    Flame,
    Terminal,
    Cpu,
    FileText,
    GitBranch,
    Star,
    GitCommitHorizontal,
    ArrowUpRight,
} from 'lucide-react';

// Use production API URL if available, else fallback to empty string (Vite proxy)
const apiUrl = import.meta.env.VITE_API_URL || '';

const SAMPLE_ROLE_FIT = [
    { role: 'ML Engineer', score: 84, primary: true },
    { role: 'Backend Dev', score: 61, primary: false },
    { role: 'Full Stack', score: 48, primary: false },
];

const SAMPLE_STACK = ['Python', 'React', 'TypeScript', 'FastAPI', 'Docker'];

const STEPS = [
    {
        step: '01',
        Icon: Terminal,
        title: 'Enter a username',
        desc: 'Type any public GitHub handle or paste a profile URL. No OAuth or sign-in required.',
    },
    {
        step: '02',
        Icon: Cpu,
        title: 'Inspect the codebase',
        desc: 'Repositories, READMEs, language shares, and commit activity are analyzed in one pass.',
    },
    {
        step: '03',
        Icon: FileText,
        title: 'Export your dossier',
        desc: 'Get role-fit scores, stack breakdown, and copy-ready resume bullets in one link.',
    },
];

/**
 * Home page — the landing page for the GitHub Profile Analyzer.
 * Pairs a concise search hero with a live-style sample dossier preview.
 * @returns {JSX.Element} Landing page
 */
function Home() {
    const [username, setUsername] = useState('');
    const [isRoastMode, setIsRoastMode] = useState(false);
    const [totalAnalyzed, setTotalAnalyzed] = useState(0);
    const [displayAnalyzed, setDisplayAnalyzed] = useState(0);
    const [totalVisitors, setTotalVisitors] = useState(0);
    const [displayVisitors, setDisplayVisitors] = useState(0);
    const navigate = useNavigate();

    /**
     * Fetches the total analysis count and visitor count from the backend on mount,
     * then runs a short count-up animation to the real values.
     */
    useEffect(() => {
        fetch(`${apiUrl}/api/stats`)
            .then(r => r.json())
            .then(data => {
                if (data.total_analyzed) {
                    setTotalAnalyzed(data.total_analyzed);
                }
                if (data.total_visitors) {
                    setTotalVisitors(data.total_visitors);
                }
            })
            .catch(() => {
                // Silently fail — counter is cosmetic, not critical
            });
    }, []);

    useEffect(() => {
        if (totalAnalyzed === 0 && totalVisitors === 0) return;

        const duration = 1200;
        const steps = 36;
        const incrementAnalyzed = totalAnalyzed / steps;
        const incrementVisitors = totalVisitors / steps;
        let step = 0;

        const timer = setInterval(() => {
            step++;
            setDisplayAnalyzed(Math.min(Math.round(incrementAnalyzed * step), totalAnalyzed));
            setDisplayVisitors(Math.min(Math.round(incrementVisitors * step), totalVisitors));
            if (step >= steps) clearInterval(timer);
        }, duration / steps);

        return () => clearInterval(timer);
    }, [totalAnalyzed, totalVisitors]);

    /**
     * Extracts a clean GitHub username from raw input (handles URLs and leading '@')
     * and navigates to the results page.
     * @param {React.FormEvent} e - Form submit event
     */
    const handleAnalyze = (e) => {
        e.preventDefault();
        let cleaned = username.trim();
        if (!cleaned) return;

        // Support pasted GitHub profile URLs like https://github.com/octocat/
        const ghMatch = cleaned.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)/i);
        if (ghMatch && ghMatch[1]) {
            cleaned = ghMatch[1];
        }
        cleaned = cleaned.replace(/^@+/, '').trim();

        if (cleaned) {
            const path = `/results/${encodeURIComponent(cleaned)}${isRoastMode ? '?mode=roast' : ''}`;
            navigate(path);
        }
    };

    return (
        <div className="min-h-screen bg-[#0b0d14] text-[#eef0f5] flex flex-col">
            {/* Top navigation bar */}
            <header className="h-14 border-b border-[#eef0f5]/[0.08] bg-[#0b0d14]">
                <div className="max-w-6xl mx-auto h-full px-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-md bg-[#11141c] border border-[#eef0f5]/[0.08] flex items-center justify-center text-[#60a5fa]">
                            <GitBranch size={15} strokeWidth={1.5} />
                        </span>
                        <span className="text-[15px] font-medium tracking-[-0.01em] text-[#eef0f5]">
                            GitHub Analyzer
                        </span>
                    </div>

                    <nav className="flex items-center gap-6 text-sm text-[#a3a9b8]">
                        <a
                            href="#how-it-works"
                            className="hidden sm:inline hover:text-[#eef0f5] transition-colors duration-150"
                        >
                            How it works
                        </a>
                        <a
                            href="https://github.com/danishansari-dev/ai-github-analyzer"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-[#eef0f5] transition-colors duration-150"
                        >
                            <span>Source</span>
                            <ArrowUpRight size={14} strokeWidth={1.5} className="text-[#7a8296]" />
                        </a>
                    </nav>
                </div>
            </header>

            {/* Hero section */}
            <main className="flex-1">
                <section className="max-w-6xl mx-auto px-6 pt-14 pb-20 lg:pt-24 lg:pb-28">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                        {/* Left: Value proposition & input */}
                        <div className="lg:col-span-6 flex flex-col items-start text-left">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#11141c] border border-[#eef0f5]/[0.08] font-mono text-xs text-[#a3a9b8] mb-6">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                                <span>Public profile dossier</span>
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.03em] leading-[1.06] text-[#eef0f5]">
                                Read what your GitHub actually proves
                            </h1>

                            <p className="mt-5 text-base sm:text-lg text-[#a3a9b8] max-w-[34rem] leading-[1.6]">
                                Enter any GitHub username or profile URL to inspect tech stack depth, career fit across 50+ engineering roles, and resume-ready project bullets.
                            </p>

                            {/* Search form */}
                            <form onSubmit={handleAnalyze} className="mt-8 w-full max-w-lg">
                                <div className="flex items-center gap-2 bg-[#11141c] rounded-[10px] border border-[#eef0f5]/[0.1] p-1.5 focus-within:border-[#3b82f6]/70 focus-within:ring-2 focus-within:ring-[#3b82f6]/15 transition-[border-color,box-shadow] duration-150">
                                    <div className="pl-3 text-[#7a8296] shrink-0">
                                        <Search size={16} strokeWidth={1.5} />
                                    </div>
                                    <input
                                        id="github-username-input"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter GitHub username"
                                        className="bg-transparent flex-1 min-w-0 px-2 py-2.5 text-sm font-mono text-[#eef0f5] placeholder-[#7a8296] outline-none"
                                    />
                                    <button
                                        id="analyze-button"
                                        type="submit"
                                        className="h-10 px-4 sm:px-5 rounded-lg bg-[#eef0f5] hover:bg-white text-[#0b0d14] font-medium text-sm inline-flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition-colors duration-150 active:scale-[0.98] cursor-pointer shrink-0"
                                    >
                                        <span>Analyze</span>
                                        <ArrowRight size={15} strokeWidth={1.5} />
                                    </button>
                                </div>
                            </form>

                            {/* Roast mode toggle & live stats */}
                            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                                <div className="flex items-center gap-2.5">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={isRoastMode}
                                        aria-label="Toggle roast mode"
                                        onClick={() => setIsRoastMode(!isRoastMode)}
                                        className={`relative w-10 h-5.5 rounded-full border transition-colors duration-150 cursor-pointer ${
                                            isRoastMode
                                                ? 'bg-[#e5484d]/20 border-[#e5484d]/60'
                                                : 'bg-[#1a1e28] border-[#eef0f5]/[0.1]'
                                        }`}
                                    >
                                        <span
                                            className={`block w-4 h-4 rounded-full transition-transform duration-150 ${
                                                isRoastMode
                                                    ? 'translate-x-5 bg-[#e5484d]'
                                                    : 'translate-x-0.5 bg-[#a3a9b8]'
                                            }`}
                                        />
                                    </button>
                                    <span className={`text-xs inline-flex items-center gap-1.5 transition-colors duration-150 ${isRoastMode ? 'text-[#eef0f5] font-medium' : 'text-[#7a8296]'}`}>
                                        <Flame size={14} strokeWidth={1.5} className={isRoastMode ? 'text-[#e5484d]' : 'text-[#7a8296]'} />
                                        <span>Roast mode</span>
                                    </span>
                                </div>

                                {(totalVisitors > 0 || totalAnalyzed > 0) && (
                                    <div className="flex items-center gap-4 font-mono text-xs text-[#7a8296] tabular-nums">
                                        {totalVisitors > 0 && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                                                {displayVisitors.toLocaleString()} visited
                                            </span>
                                        )}
                                        {totalAnalyzed > 0 && (
                                            <span>{displayAnalyzed.toLocaleString()} analyzed</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: Sample dossier preview (the focal product visual) */}
                        <div className="lg:col-span-6">
                            <div className="rounded-2xl border border-[#eef0f5]/[0.08] bg-[#11141c] overflow-hidden">
                                {/* Dossier header bar */}
                                <div className="px-5 py-3.5 border-b border-[#eef0f5]/[0.08] bg-[#07080d] flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="w-2 h-2 rounded-full bg-[#4cc38a] shrink-0" />
                                        <span className="font-mono text-xs text-[#eef0f5] truncate">
                                            @danishansari-dev
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-[#1a1e28] border border-[#eef0f5]/[0.08] font-mono text-[11px] text-[#a3a9b8]">
                                            Full stack
                                        </span>
                                    </div>
                                    <div className="font-mono text-xs tabular-nums text-[#a3a9b8] shrink-0">
                                        Score <span className="text-[#60a5fa] font-medium">82</span>/100
                                    </div>
                                </div>

                                {/* Dossier body */}
                                <div className="p-6 space-y-6">
                                    {/* Tech stack */}
                                    <div>
                                        <div className="flex items-center justify-between mb-2.5">
                                            <span className="text-xs font-medium text-[#7a8296]">Detected stack</span>
                                            <span className="font-mono text-[11px] text-[#7a8296] tabular-nums">5 primary</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {SAMPLE_STACK.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="px-2.5 py-1 rounded-md bg-[#1a1e28] border border-[#eef0f5]/[0.08] font-mono text-xs text-[#eef0f5]"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="border-t border-[#eef0f5]/[0.08]" />

                                    {/* Role fit bars */}
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-xs font-medium text-[#7a8296]">Role fit</span>
                                            <span className="font-mono text-[11px] text-[#7a8296]">Top 3 tracks</span>
                                        </div>
                                        <div className="space-y-3">
                                            {SAMPLE_ROLE_FIT.map((item) => (
                                                <div key={item.role}>
                                                    <div className="flex justify-between items-center text-xs mb-1.5">
                                                        <span className={item.primary ? 'text-[#eef0f5] font-medium' : 'text-[#a3a9b8]'}>
                                                            {item.role}
                                                        </span>
                                                        <span className={`font-mono tabular-nums ${item.primary ? 'text-[#60a5fa]' : 'text-[#7a8296]'}`}>
                                                            {item.score}%
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-1.5 rounded-sm bg-[#1a1e28] overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-sm ${item.primary ? 'bg-[#3b82f6]' : 'bg-[#4b5563]'}`}
                                                            style={{ width: `${item.score}%` }}
                                                            aria-hidden="true"
                                                            aria-label={`${item.role} ${item.score}%`}
                                                            role="presentation"
                                                            data-role={item.role}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="border-t border-[#eef0f5]/[0.08]" />

                                    {/* Sample repository + resume bullet */}
                                    <div className="rounded-lg bg-[#0b0d14] border border-[#eef0f5]/[0.08] p-4 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-xs font-medium text-[#eef0f5]">
                                                ai-github-analyzer
                                            </span>
                                            <div className="flex items-center gap-3 font-mono text-[11px] text-[#7a8296] tabular-nums">
                                                <span className="inline-flex items-center gap-1">
                                                    <Star size={12} strokeWidth={1.5} />
                                                    5
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <GitCommitHorizontal size={12} strokeWidth={1.5} />
                                                    185
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-xs text-[#a3a9b8] leading-relaxed pl-3 border-l-2 border-[#3b82f6]/50">
                                            Built a GitHub profile analyzer that maps repository languages and READMEs into role-fit scores and resume bullets.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section id="how-it-works" className="border-t border-[#eef0f5]/[0.08] py-20">
                    <div className="max-w-6xl mx-auto px-6">
                        <div className="mb-10">
                            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#eef0f5]">
                                How it works
                            </h2>
                            <p className="mt-2 text-sm text-[#a3a9b8]">
                                Three steps from a GitHub handle to a shareable engineering summary.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-[#eef0f5]/[0.08] bg-[#11141c] divide-y md:divide-y-0 md:divide-x divide-[#eef0f5]/[0.08]">
                            {STEPS.map((item) => {
                                const Icon = item.Icon;
                                return (
                                    <div key={item.step} className="p-6 sm:p-8 flex flex-col">
                                        <div className="flex items-center justify-between mb-6">
                                            <span className="w-8 h-8 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/[0.08] flex items-center justify-center text-[#a3a9b8]">
                                                <Icon size={16} strokeWidth={1.5} />
                                            </span>
                                            <span className="font-mono text-xs text-[#7a8296] tabular-nums">
                                                {item.step}
                                            </span>
                                        </div>
                                        <h3 className="text-base font-medium text-[#eef0f5] mb-2">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-[#a3a9b8] leading-relaxed">
                                            {item.desc}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#eef0f5]/[0.08] py-6">
                <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7a8296]">
                    <div className="flex items-center gap-2 font-mono">
                        <a
                            href="https://fastapi.tiangolo.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 rounded bg-[#11141c] border border-[#eef0f5]/[0.08] hover:text-[#eef0f5] transition-colors duration-150"
                        >
                            FastAPI
                        </a>
                        <a
                            href="https://groq.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 rounded bg-[#11141c] border border-[#eef0f5]/[0.08] hover:text-[#eef0f5] transition-colors duration-150"
                        >
                            Groq
                        </a>
                        <a
                            href="https://react.dev"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 rounded bg-[#11141c] border border-[#eef0f5]/[0.08] hover:text-[#eef0f5] transition-colors duration-150"
                        >
                            React
                        </a>
                    </div>

                    <a
                        href="https://github.com/danishansari-dev/ai-github-analyzer"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#a3a9b8] hover:text-[#eef0f5] transition-colors duration-150"
                    >
                        <span>View on GitHub</span>
                        <ArrowUpRight size={14} strokeWidth={1.5} />
                    </a>
                </div>
            </footer>
        </div>
    );
}

export default Home;
