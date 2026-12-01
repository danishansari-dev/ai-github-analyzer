import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Flame, Github, Search, Sparkles, Terminal, CheckCircle2, FileText, Layers } from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || '';

const SAMPLE_PROFILES = ['danishansari-dev', 'torvalds', 'gaearon'];

/**
 * Extracts a clean GitHub handle from raw user input (supports full URLs and leading '@').
 * @param {string} raw - Raw input string from the search field
 * @returns {string} Cleaned GitHub username
 */
function normalizeGitHubInput(raw) {
    let cleaned = (raw || '').trim();
    if (!cleaned) return '';

    const ghMatch = cleaned.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)/i);
    if (ghMatch && ghMatch[1]) {
        cleaned = ghMatch[1];
    }
    return cleaned.replace(/^@+/, '').trim();
}

/**
 * Home — Focused landing page for the Developer Dossier & Career Brief analyzer.
 * Surfaces immediate search, mode selection, quick-try handles, and a clear
 * 3-column preview of the real deliverables.
 * @returns {JSX.Element} Landing page
 */
function Home() {
    const [username, setUsername] = useState('');
    const [isRoastMode, setIsRoastMode] = useState(false);
    const [totalAnalyzed, setTotalAnalyzed] = useState(0);
    const [totalVisitors, setTotalVisitors] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`${apiUrl}/api/stats`)
            .then((r) => r.json())
            .then((data) => {
                if (data.total_analyzed) setTotalAnalyzed(data.total_analyzed);
                if (data.total_visitors) setTotalVisitors(data.total_visitors);
            })
            .catch(() => {
                // Cosmetic stats — fail silently if backend is unreachable
            });
    }, []);

    /**
     * Navigates to the results dossier for the normalized username.
     * @param {React.FormEvent} e - Form submit event
     */
    const handleAnalyze = (e) => {
        e.preventDefault();
        const cleaned = normalizeGitHubInput(username);
        if (cleaned) {
            navigate(`/results/${encodeURIComponent(cleaned)}${isRoastMode ? '?mode=roast' : ''}`);
        }
    };

    /**
     * Navigates directly to a sample GitHub profile.
     * @param {string} handle - Sample GitHub username
     */
    const handleSampleClick = (handle) => {
        navigate(`/results/${encodeURIComponent(handle)}${isRoastMode ? '?mode=roast' : ''}`);
    };

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
            {/* Minimal Top Bar */}
            <header className="h-14 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-sm sticky top-0 z-30">
                <div className="max-w-6xl mx-auto h-full px-5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-100">
                            <Terminal className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-sm tracking-tight text-zinc-100">
                            AI GitHub Analyzer
                        </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                        {(totalVisitors > 0 || totalAnalyzed > 0) && (
                            <span className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 font-mono">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                {totalAnalyzed > 0 ? `${totalAnalyzed.toLocaleString()} analyzed` : `${totalVisitors.toLocaleString()} visitors`}
                            </span>
                        )}
                        <a
                            href="https://github.com/danishansari-dev/ai-github-analyzer"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 transition-colors"
                        >
                            <Github className="w-3.5 h-3.5" />
                            <span>Star</span>
                        </a>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {/* Search Hero */}
                <section className="max-w-4xl mx-auto px-5 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 mb-6">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Developer Dossier · Role Fit · ATS Resume Kit</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-50 leading-[1.08]">
                        Turn any GitHub profile into a
                        <span className="text-indigo-400"> hiring-ready brief.</span>
                    </h1>

                    <p className="mt-5 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                        Paste a GitHub username or profile URL to get an instant career role fit breakdown, verified tech stack, and copy-ready resume bullets derived from real repositories.
                    </p>

                    {/* Mode Segmented Control */}
                    <div className="mt-8 inline-flex p-1 rounded-lg bg-zinc-900 border border-zinc-800">
                        <button
                            type="button"
                            onClick={() => setIsRoastMode(false)}
                            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                !isRoastMode
                                    ? 'bg-zinc-100 text-zinc-950'
                                    : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                        >
                            Professional Brief
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsRoastMode(true)}
                            className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                isRoastMode
                                    ? 'bg-amber-500 text-zinc-950'
                                    : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                        >
                            <Flame className="w-3.5 h-3.5" />
                            <span>Roast Mode</span>
                        </button>
                    </div>

                    {/* Search Form */}
                    <form onSubmit={handleAnalyze} className="mt-5 max-w-xl mx-auto">
                        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 focus-within:border-indigo-500/70 transition-colors">
                            <div className="pl-3 text-zinc-500">
                                <Search className="w-4 h-4" />
                            </div>
                            <input
                                id="github-username-input"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter GitHub username or URL..."
                                className="flex-1 bg-transparent py-2.5 px-2 text-sm sm:text-base text-zinc-100 placeholder-zinc-500 outline-none"
                            />
                            <button
                                id="analyze-button"
                                type="submit"
                                className={`px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                                    isRoastMode
                                        ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                                        : 'bg-zinc-100 hover:bg-white text-zinc-950'
                                }`}
                            >
                                <span>{isRoastMode ? 'Roast' : 'Analyze'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </form>

                    {/* Quick-try sample profiles */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
                        <span>Try:</span>
                        {SAMPLE_PROFILES.map((handle) => (
                            <button
                                key={handle}
                                type="button"
                                onClick={() => handleSampleClick(handle)}
                                className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono transition-colors cursor-pointer"
                            >
                                @{handle}
                            </button>
                        ))}
                    </div>
                </section>

                {/* 3-Column Real Deliverable Preview */}
                <section className="max-w-6xl mx-auto px-5 pb-20 border-t border-zinc-800/80 pt-14">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-widest text-indigo-400 mb-1.5">
                                Inside Every Report
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
                                Built for candidates &amp; technical recruiters
                            </h2>
                        </div>
                        <p className="text-sm text-zinc-500">
                            No OAuth required · Public repos &amp; READMEs only
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Deliverable 1: Hiring Verdict */}
                        <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                                        01 · Hiring Verdict
                                    </span>
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                </div>
                                <div className="flex items-baseline gap-2 mb-4">
                                    <span className="text-3xl font-bold text-zinc-100 font-mono">84</span>
                                    <span className="text-xs text-zinc-500">/ 100 Profile Score</span>
                                </div>
                                <div className="space-y-3">
                                    {[
                                        { role: 'Full Stack Developer', score: 88, color: 'bg-indigo-400' },
                                        { role: 'Backend Developer', score: 79, color: 'bg-emerald-400' },
                                        { role: 'ML Engineer', score: 64, color: 'bg-cyan-400' },
                                    ].map((item) => (
                                        <div key={item.role}>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-zinc-300">{item.role}</span>
                                                <span className="font-mono text-zinc-400">{item.score}%</span>
                                            </div>
                                            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${item.color}`}
                                                    style={{ width: `${item.score}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <p className="mt-5 pt-4 border-t border-zinc-800/80 text-xs text-zinc-500">
                                Evidence-based scoring across 60+ roles with hiring reasoning.
                            </p>
                        </div>

                        {/* Deliverable 2: Detected Stack */}
                        <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                                        02 · Detected Stack
                                    </span>
                                    <Layers className="w-4 h-4 text-indigo-400" />
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1.5">Languages</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {['Python', 'TypeScript', 'SQL'].map((t) => (
                                                <span key={t} className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-200">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1.5">Frameworks &amp; Cloud</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {['React', 'FastAPI', 'PyTorch', 'Docker'].map((t) => (
                                                <span key={t} className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-200">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <p className="mt-5 pt-4 border-t border-zinc-800/80 text-xs text-zinc-500">
                                Categorized directly from repositories, dependencies, and READMEs.
                            </p>
                        </div>

                        {/* Deliverable 3: ATS Resume Bullets */}
                        <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                                        03 · ATS Resume Bullets
                                    </span>
                                    <FileText className="w-4 h-4 text-cyan-400" />
                                </div>
                                <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                                    <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800/80">
                                        Engineered a FastAPI &amp; Groq LLM pipeline analyzing 50+ repositories in under 4s with Redis caching.
                                    </div>
                                    <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800/80">
                                        Built a responsive React 19 + Tailwind dashboard with one-click PNG &amp; Markdown resume exports.
                                    </div>
                                </div>
                            </div>
                            <p className="mt-5 pt-4 border-t border-zinc-800/80 text-xs text-zinc-500">
                                Copy individual bullets or export all as Plain Text / Markdown.
                            </p>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-zinc-800/80 py-6 px-5 text-xs text-zinc-500">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span>AI GitHub Analyzer — Open Source Developer Intelligence</span>
                    <div className="flex items-center gap-4">
                        <a href="https://fastapi.tiangolo.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">
                            FastAPI
                        </a>
                        <a href="https://groq.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">
                            Groq
                        </a>
                        <a href="https://react.dev" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300 transition-colors">
                            React
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Home;
