import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toPng } from 'html-to-image';
import { ArrowLeft, Download, Flame, Github, Search, Share2, Sparkles, CheckCircle2 } from 'lucide-react';
import LoadingScreen from '../components/LoadingScreen';
import ProfileCard from '../components/ProfileCard';
import RepoShowcase from '../components/RepoShowcase';
import ResumeBullets from '../components/ResumeBullets';
import GitHubStats from '../components/GitHubStats';
import TechStackGrid from '../components/TechStackGrid';
import RoleScoreCard from '../components/RoleScoreCard';
import { ROLE_LABELS } from '../lib/roleLabels';
import ScoreRing from '../components/ScoreRing';

const FETCH_TIMEOUT_MS = 90000;
const apiUrl = import.meta.env.VITE_API_URL || '';

const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'career', label: 'Career Fit' },
    { id: 'resume', label: 'Resume Kit' },
    { id: 'stats', label: 'GitHub Stats' },
];

/**
 * Results — Tabbed Developer Dossier & Career Brief workspace.
 * Surfaces identity, score, AI summary, and Top 3 role matches above the fold,
 * with tabbed deep-dives for Tech Stack/Repos, full Career Fit, ATS Resume Kit, and Stats.
 * @returns {JSX.Element|null} Results dashboard
 */
function Results() {
    const { username: rawUsername } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const username = rawUsername ? String(rawUsername).split('#')[0].trim() : '';
    const mode = searchParams.get('mode') || 'normal';
    const isRoast = mode === 'roast';

    useEffect(() => {
        if (!username) navigate('/');
    }, [username, navigate]);

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [errorCode, setErrorCode] = useState(null);
    const [toast, setToast] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [quickSearch, setQuickSearch] = useState('');
    const [downloading, setDownloading] = useState(false);

    const dashboardRef = useRef(null);
    const toastTimerRef = useRef(null);

    const showToast = (message) => {
        setToast(message);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToast(null), 2500);
    };

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!username) {
            setLoading(false);
            return;
        }

        let isCancelled = false;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        const fetchAnalysis = async () => {
            setLoading(true);
            setError(null);
            setErrorCode(null);

            try {
                const url = `${apiUrl}/api/analyze/${encodeURIComponent(username)}${isRoast ? '?mode=roast' : ''}`;
                const response = await fetch(url, { signal: controller.signal });

                clearTimeout(timeoutId);
                if (isCancelled) return;

                if (!response.ok) {
                    const errorData = await response.json().catch(() => null);
                    const apiMessage = errorData?.detail || null;

                    if (response.status === 404 || response.status === 422) {
                        setErrorCode(404);
                        throw new Error(apiMessage || `We couldn't find GitHub user '@${username}'. Check the spelling and try again.`);
                    } else if (response.status === 429) {
                        setErrorCode(429);
                        throw new Error(apiMessage || 'API rate limit exceeded. Please try again shortly.');
                    } else {
                        setErrorCode(response.status);
                        throw new Error(apiMessage || `Server error ${response.status}: ${response.statusText}`);
                    }
                }

                const result = await response.json();
                if (!isCancelled) {
                    setData(result);
                }
            } catch (err) {
                clearTimeout(timeoutId);
                if (!isCancelled) {
                    if (err.name === 'AbortError') {
                        setErrorCode(0);
                        setError('Analysis is taking too long. Please try again.');
                    } else {
                        setError(err.message || 'An unexpected error occurred.');
                    }
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        fetchAnalysis();
        return () => {
            isCancelled = true;
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [username, isRoast]);

    const handleQuickSearch = (e) => {
        e.preventDefault();
        let cleaned = quickSearch.trim();
        if (!cleaned) return;
        const ghMatch = cleaned.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)/i);
        if (ghMatch && ghMatch[1]) cleaned = ghMatch[1];
        cleaned = cleaned.replace(/^@+/, '').trim();
        if (cleaned) {
            setQuickSearch('');
            navigate(`/results/${encodeURIComponent(cleaned)}${isRoast ? '?mode=roast' : ''}`);
        }
    };

    const handleShareLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast('Link copied to clipboard');
        } catch {
            showToast('Could not copy link');
        }
    };

    const handleDownloadPng = async () => {
        if (!dashboardRef.current || downloading) return;
        setDownloading(true);
        try {
            const dataUrl = await toPng(dashboardRef.current, {
                backgroundColor: '#09090b',
                pixelRatio: 2,
                cacheBust: true,
            });
            const link = document.createElement('a');
            link.download = `${username}-github-dossier.png`;
            link.href = dataUrl;
            link.click();
            showToast('Dossier PNG downloaded');
        } catch {
            showToast('Could not generate image');
        } finally {
            setDownloading(false);
        }
    };

    const techStack = useMemo(() => {
        const primaryStack = data?.stack?.primary_stack || [];
        if (!Array.isArray(primaryStack) || primaryStack.length === 0) return [];

        const seen = new Set();
        return primaryStack.filter((item) => {
            if (typeof item !== 'string' || !item.trim()) return false;
            const lower = item.toLowerCase();
            if (seen.has(lower)) return false;
            seen.add(lower);
            return true;
        });
    }, [data?.stack?.primary_stack]);

    const top3Roles = useMemo(() => {
        const explicit = data?.role_fit?.top_3_roles;
        if (Array.isArray(explicit) && explicit.length > 0) {
            return explicit.slice(0, 3).map((r) => ({
                role: r.role,
                label: r.label || ROLE_LABELS[r.role] || r.role,
                score: r.score,
            }));
        }
        const scores = data?.role_fit?.scores || {};
        return Object.entries(scores)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([role, score]) => ({
                role,
                label: ROLE_LABELS[role] || role,
                score,
            }));
    }, [data?.role_fit]);

    if (!username) return null;

    const roleScores = data?.role_fit?.scores || {};
    const strengths = data?.stack?.strengths || [];
    const summaryText = data?.stack?.profile_summary || data?.summary || '';

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 pb-16">
            {/* Sticky Workspace Header */}
            <header className="no-print sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/95 backdrop-blur-sm">
                <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer shrink-0"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Home</span>
                        </button>

                        <form onSubmit={handleQuickSearch} className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 focus-within:border-zinc-600 w-56">
                            <Search className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <input
                                type="text"
                                value={quickSearch}
                                onChange={(e) => setQuickSearch(e.target.value)}
                                placeholder="Analyze another user..."
                                className="bg-transparent text-xs text-zinc-100 placeholder-zinc-500 outline-none w-full"
                            />
                        </form>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => navigate(`/results/${encodeURIComponent(username)}${isRoast ? '' : '?mode=roast'}`)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                                isRoast
                                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100'
                            }`}
                        >
                            {isRoast ? <Sparkles className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                            <span>{isRoast ? 'Normal Mode' : 'Roast Mode'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleShareLink}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer"
                        >
                            <Share2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Share</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleDownloadPng}
                            disabled={downloading || !data}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white disabled:opacity-50 text-xs font-semibold text-zinc-950 transition-colors cursor-pointer"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>{downloading ? 'Exporting...' : 'Download PNG'}</span>
                        </button>

                        <a
                            href="https://github.com/danishansari-dev/ai-github-analyzer"
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Star on GitHub"
                            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
                        >
                            <Github className="w-3.5 h-3.5" />
                            <span>Star</span>
                        </a>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-5 pt-8 space-y-6">
                {loading && !error && <LoadingScreen username={username} isRoast={isRoast} />}

                {error && (
                    <div className="p-10 rounded-xl bg-[#111114] border border-red-500/30 text-center max-w-lg mx-auto mt-10">
                        <h2 className="text-xl font-semibold text-zinc-100 mb-2">
                            {errorCode === 404 ? 'GitHub User Not Found' : errorCode === 429 ? 'Rate Limit Reached' : 'Analysis Failed'}
                        </h2>
                        <p className="text-sm text-zinc-400 mb-6">{error}</p>
                        <div className="flex justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="px-4 py-2 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold cursor-pointer"
                            >
                                ← Back Home
                            </button>
                            {errorCode !== 404 && (
                                <button
                                    type="button"
                                    onClick={() => window.location.reload()}
                                    className="px-4 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-medium cursor-pointer"
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {!loading && data && (
                    <div className="space-y-6 animate-in fade-in">
                        {/* Above-the-Fold Executive Verdict */}
                        <section
                            ref={dashboardRef}
                            className="p-6 rounded-2xl bg-[#111114] border border-zinc-800/90 grid grid-cols-1 lg:grid-cols-12 gap-6"
                        >
                            {/* Left: Identity & Links */}
                            <div className="lg:col-span-5 lg:border-r lg:border-zinc-800/80 lg:pr-6">
                                <ProfileCard
                                    data={data}
                                    username={username}
                                    socialLinks={data?.social_links || {}}
                                />
                            </div>

                            {/* Right: Score + Summary + Top 3 Role Matches */}
                            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                                    <ScoreRing score={data.overall_score} />
                                    <div className="flex-1 text-center sm:text-left">
                                        <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-1.5">
                                            {isRoast ? '🔥 Roast Verdict' : 'Executive Summary'}
                                        </p>
                                        <p className="text-sm text-zinc-200 leading-relaxed">
                                            {summaryText || 'No summary available.'}
                                        </p>
                                    </div>
                                </div>

                                {/* Top 3 Career Role Matches */}
                                {top3Roles.length > 0 && (
                                    <div className="pt-4 border-t border-zinc-800/80">
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                                                Top Career Matches
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('career')}
                                                className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
                                            >
                                                View all roles →
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                            {top3Roles.map((item, idx) => (
                                                <div
                                                    key={item.role}
                                                    className="p-3 rounded-lg bg-zinc-900/70 border border-zinc-800/80"
                                                >
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <span className="text-xs font-medium text-zinc-200 truncate">
                                                            {item.label}
                                                        </span>
                                                        <span className={`text-xs font-mono font-bold ${
                                                            idx === 0 ? 'text-emerald-400' : 'text-indigo-400'
                                                        }`}>
                                                            {item.score}%
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-1 rounded-full bg-zinc-800 overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-400' : 'bg-indigo-400'}`}
                                                            style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Workspace Tab Bar */}
                        <div
                            role="tablist"
                            aria-label="Analysis sections"
                            className="no-print flex items-center gap-1 p-1 rounded-xl bg-[#111114] border border-zinc-800/90 overflow-x-auto"
                        >
                            {TABS.map((tab) => {
                                const isSelected = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isSelected}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                            isSelected
                                                ? 'bg-zinc-100 text-zinc-950 font-semibold'
                                                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Tab Content */}
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                {strengths.length > 0 && (
                                    <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90">
                                        <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-3">
                                            {isRoast ? '🔥 Roast Observations' : 'Key Evidence & Strengths'}
                                        </h3>
                                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {strengths.map((item, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-2.5 p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 text-xs text-zinc-300 leading-relaxed"
                                                >
                                                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${
                                                        isRoast ? 'text-amber-400' : 'text-emerald-400'
                                                    }`} />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <TechStackGrid skills={techStack} />
                                <RepoShowcase repos={data.top_repos} />
                            </div>
                        )}

                        {activeTab === 'career' && (
                            <RoleScoreCard
                                scores={roleScores}
                                reasoning={data?.role_fit?.reasoning || ''}
                            />
                        )}

                        {activeTab === 'resume' && (
                            data?.resume_bullets?.length > 0 ? (
                                <ResumeBullets
                                    resume_bullets={data.resume_bullets}
                                    onCopy={(msg) => showToast(msg || 'Copied to clipboard')}
                                />
                            ) : (
                                <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 text-sm text-zinc-500">
                                    No resume bullets were generated for this profile.
                                </div>
                            )
                        )}

                        {activeTab === 'stats' && (
                            <div className="rounded-xl bg-[#111114] border border-zinc-800/90 p-4">
                                <GitHubStats
                                    username={username}
                                    userId={data?.github_user_id ?? data?.user_id ?? ''}
                                />
                            </div>
                        )}
                    </div>
                )}
            </main>

            {toast && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 rounded-lg bg-zinc-100 text-zinc-950 font-semibold text-xs shadow-xl animate-in slide-in-from-bottom-4">
                    {toast}
                </div>
            )}
        </div>
    );
}

export default Results;
