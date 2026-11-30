import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toPng } from 'html-to-image';
import {
    ArrowLeft,
    Flame,
    Share2,
    Download,
    Star,
    AlertCircle,
    Clock,
    SearchX,
    Check,
} from 'lucide-react';
import LoadingScreen from '../components/LoadingScreen';
import ProfileCard from '../components/ProfileCard';
import RepoShowcase from '../components/RepoShowcase';
import ResumeBullets from '../components/ResumeBullets';
import GitHubStats from '../components/GitHubStats';
import OrbitingSkills from '../components/OrbitingSkills';
import RoleScoreCard from '../components/RoleScoreCard';
import SpotlightCard from '../components/SpotlightCard';
import ScoreRing from '../components/ScoreRing';

// 90-second timeout so the loading screen never spins forever
const FETCH_TIMEOUT_MS = 90000;

// Use production API URL if available, else fallback to empty string (Vite proxy)
const apiUrl = import.meta.env.VITE_API_URL || '';

/**
 * Results page — Fetches analysis data from the backend for a given GitHub username
 * and renders the profile dossier. Supports normal and roast modes, plus PNG export.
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
    const [starRequired, setStarRequired] = useState(false);
    const [startTrigger, setStartTrigger] = useState(0);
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
        if (!localStorage.getItem('has_starred')) {
            setStarRequired(true);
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
                        throw new Error(apiMessage || `Could not find GitHub user @${username}. Check the spelling and try again.`);
                    } else if (response.status === 429) {
                        setErrorCode(429);
                        throw new Error(apiMessage || 'GitHub API rate limit exceeded. Try again in about an hour.');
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
                        setError('Analysis timed out. Please try again.');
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
    }, [username, isRoast, startTrigger]);

    const handleStarRepo = () => {
        window.open('https://github.com/danishansari-dev/ai-github-analyzer', '_blank');
        localStorage.setItem('has_starred', 'true');
        setStarRequired(false);
        setStartTrigger((prev) => prev + 1);
    };

    const handleAlreadyStarred = () => {
        localStorage.setItem('has_starred', 'true');
        setStarRequired(false);
        setStartTrigger((prev) => prev + 1);
    };

    /**
     * Copies the shareable results URL to clipboard.
     */
    const handleShareLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast('Link copied to clipboard');
        } catch {
            showToast('Could not copy link');
        }
    };

    /**
     * Captures the top hero summary card grid as a downloadable PNG snapshot.
     */
    const handleDownloadPng = async () => {
        if (!dashboardRef.current || downloading) return;
        setDownloading(true);
        try {
            const dataUrl = await toPng(dashboardRef.current, {
                backgroundColor: '#0b0d14',
                pixelRatio: 2,
                cacheBust: true,
            });
            const link = document.createElement('a');
            link.download = `${username}-github-analysis.png`;
            link.href = dataUrl;
            link.click();
            showToast('Card exported');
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

    if (!username) return null;

    const roleScores = data?.role_fit?.scores || {};
    const hasRoleScores = Object.values(roleScores).some((score) => score > 25);

    const summaryText =
        data?.summary ||
        data?.stack?.profile_summary ||
        data?.ai_summary ||
        data?.stack?.summary ||
        data?.analysis?.summary ||
        '';

    return (
        <div className="min-h-screen bg-[#0b0d14] text-[#eef0f5] pb-16 scroll-smooth">
            <style>
                {`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; color: black !important; }
                    .print-card {
                        background: white !important;
                        border: 1px solid #e5e7eb !important;
                        box-shadow: none !important;
                        break-inside: avoid;
                    }
                }
                `}
            </style>

            <main className="w-full max-w-[1400px] mx-auto px-6 py-8 space-y-6">
                {loading && !error && <LoadingScreen />}

                {error && (
                    <div className="p-10 rounded-2xl bg-[#11141c] border border-[#e5484d]/30 text-center max-w-lg mx-auto mt-12">
                        <div className="w-11 h-11 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/20 text-[#e5484d] flex items-center justify-center mx-auto mb-5">
                            {errorCode === 404 ? (
                                <SearchX size={20} strokeWidth={1.5} />
                            ) : errorCode === 429 ? (
                                <Clock size={20} strokeWidth={1.5} />
                            ) : (
                                <AlertCircle size={20} strokeWidth={1.5} />
                            )}
                        </div>
                        <h2 className="text-xl font-medium text-[#eef0f5] mb-2">
                            {errorCode === 404 ? 'User not found' : errorCode === 429 ? 'Rate limited' : 'Analysis failed'}
                        </h2>
                        <p className="text-sm text-[#a3a9b8] mb-8 leading-relaxed">{error}</p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="h-9 px-4 rounded-lg bg-[#eef0f5] hover:bg-white text-[#0b0d14] text-sm font-medium transition-colors duration-150 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                                <ArrowLeft size={15} strokeWidth={1.5} />
                                <span>Try another</span>
                            </button>
                            {errorCode !== 404 && (
                                <button
                                    type="button"
                                    onClick={() => window.location.reload()}
                                    className="h-9 px-4 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/[0.08] text-sm font-medium text-[#eef0f5] hover:border-[#eef0f5]/[0.16] transition-colors duration-150 cursor-pointer"
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {!loading && data && (
                    <div className="space-y-6 animate-in fade-in">
                        {/* Top action bar */}
                        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#eef0f5]/[0.08]">
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="h-9 px-3.5 rounded-lg bg-[#11141c] border border-[#eef0f5]/[0.08] text-sm font-medium text-[#a3a9b8] hover:text-[#eef0f5] hover:border-[#eef0f5]/[0.16] transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer"
                            >
                                <ArrowLeft size={15} strokeWidth={1.5} />
                                <span>Analyze another</span>
                            </button>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => navigate(`/results/${encodeURIComponent(username)}${isRoast ? '' : '?mode=roast'}`)}
                                    className={`h-9 px-3.5 rounded-lg border text-sm font-medium transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer ${
                                        isRoast
                                            ? 'bg-[#e5484d]/15 border-[#e5484d]/40 text-[#eef0f5] hover:bg-[#e5484d]/20'
                                            : 'bg-[#11141c] border-[#eef0f5]/[0.08] text-[#a3a9b8] hover:text-[#eef0f5] hover:border-[#eef0f5]/[0.16]'
                                    }`}
                                >
                                    <Flame size={14} strokeWidth={1.5} className={isRoast ? 'text-[#e5484d]' : 'text-[#7a8296]'} />
                                    <span>{isRoast ? 'Switch to normal' : 'Roast mode'}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleShareLink}
                                    className="h-9 px-3.5 rounded-lg bg-[#11141c] border border-[#eef0f5]/[0.08] text-sm font-medium text-[#a3a9b8] hover:text-[#eef0f5] hover:border-[#eef0f5]/[0.16] transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Share2 size={14} strokeWidth={1.5} />
                                    <span>Share link</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDownloadPng}
                                    disabled={downloading}
                                    className="h-9 px-4 rounded-lg bg-[#eef0f5] hover:bg-white disabled:opacity-50 text-sm font-medium text-[#0b0d14] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Download size={14} strokeWidth={1.5} />
                                    <span>{downloading ? 'Exporting' : 'Download PNG'}</span>
                                </button>
                            </div>
                        </div>

                        {/* HERO LAYOUT: 2-Column (captured for PNG export) */}
                        <div ref={dashboardRef} className="flex flex-col lg:flex-row gap-4 w-full">
                            {/* LEFT COLUMN — Profile Card */}
                            <div className="lg:w-[40%]">
                                <SpotlightCard className="p-6 h-full print-card">
                                    <ProfileCard
                                        data={data}
                                        username={username}
                                        isRoast={isRoast}
                                        socialLinks={data?.social_links || {}}
                                    />
                                </SpotlightCard>
                            </div>

                            {/* RIGHT COLUMN — Score + Summary & Orbiting Skills */}
                            <div className="lg:w-[60%] flex flex-col gap-4">
                                <SpotlightCard className="p-6 print-card">
                                    <div className="flex flex-col sm:flex-row items-center gap-6 h-full">
                                        <div className="flex flex-col items-center gap-2 shrink-0" style={{ minWidth: '176px' }}>
                                            <p className="text-xs font-medium text-[#7a8296]">Profile score</p>
                                            <ScoreRing score={data.overall_score} />
                                        </div>

                                        <div className="flex-1 flex flex-col justify-center gap-2">
                                            <p className="text-xs font-medium text-[#7a8296]">Summary</p>
                                            {summaryText ? (
                                                <p className="text-sm text-[#a3a9b8] leading-relaxed text-center sm:text-left">
                                                    {summaryText}
                                                </p>
                                            ) : (
                                                <p className="text-sm text-[#7a8296]">No summary available.</p>
                                            )}
                                        </div>
                                    </div>
                                </SpotlightCard>

                                <SpotlightCard
                                    className="p-2 flex items-center justify-center w-full flex-1 overflow-hidden print-card"
                                    style={{ minHeight: '480px', height: '480px' }}
                                >
                                    <OrbitingSkills skills={techStack} />
                                </SpotlightCard>
                            </div>
                        </div>

                        {/* Career Role Fit */}
                        {hasRoleScores && (
                            <div className="rounded-2xl bg-[#11141c] border border-[#eef0f5]/[0.08] w-full p-6 sm:p-8 print-card">
                                <RoleScoreCard
                                    scores={roleScores}
                                    reasoning={data?.role_fit?.reasoning || ''}
                                />
                            </div>
                        )}

                        {/* GitHub Statistics */}
                        <div className="rounded-2xl bg-[#11141c] border border-[#eef0f5]/[0.08] w-full p-6 sm:p-8 overflow-hidden print-card">
                            <GitHubStats username={username} userId={data?.github_user_id ?? data?.user_id ?? ''} />
                        </div>

                        {/* Top Repositories */}
                        <div className="rounded-2xl bg-[#11141c] border border-[#eef0f5]/[0.08] w-full p-6 sm:p-8 print-card">
                            <RepoShowcase repos={data.top_repos} />
                        </div>

                        {/* Resume bullets */}
                        {data?.resume_bullets?.length > 0 && (
                            <div className="rounded-2xl bg-[#11141c] border border-[#eef0f5]/[0.08] w-full p-6 sm:p-8 print-card">
                                <ResumeBullets
                                    resume_bullets={data.resume_bullets}
                                    onCopy={() => showToast('Copied to clipboard')}
                                />
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* STAR GATE OVERLAY */}
            {starRequired && (
                <div className="fixed inset-0 z-[100] bg-[#07080d]/90 flex items-center justify-center p-6">
                    <div className="max-w-md w-full text-center p-8 rounded-2xl bg-[#11141c] border border-[#eef0f5]/[0.1] relative">
                        <div className="w-12 h-12 rounded-xl bg-[#1a1e28] border border-[#eef0f5]/[0.08] text-[#eef0f5] flex items-center justify-center mx-auto mb-5">
                            <Star size={20} strokeWidth={1.5} />
                        </div>
                        <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#eef0f5] mb-2">
                            Star the repository
                        </h2>
                        <p className="text-sm text-[#a3a9b8] mb-8 leading-relaxed">
                            Star the project on GitHub to unlock the full profile analysis.
                        </p>
                        <div className="space-y-2.5">
                            <button
                                type="button"
                                onClick={handleStarRepo}
                                className="w-full h-11 rounded-lg bg-[#eef0f5] hover:bg-white text-[#0b0d14] font-medium text-sm transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Star size={15} strokeWidth={1.5} />
                                <span>Star on GitHub</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleAlreadyStarred}
                                className="w-full h-10 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/[0.08] text-[#a3a9b8] hover:text-[#eef0f5] font-medium text-xs transition-colors duration-150 cursor-pointer"
                            >
                                I already starred it
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TOAST */}
            {toast && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/[0.14] text-[#eef0f5] font-mono text-xs inline-flex items-center gap-2 animate-in slide-in-from-bottom-4">
                    <Check size={14} strokeWidth={1.75} className="text-[#4cc38a]" />
                    <span>{toast}</span>
                </div>
            )}
        </div>
    );
}

export default Results;
