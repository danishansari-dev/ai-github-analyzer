import { useState, useMemo } from 'react';
import { FolderGit2, GitCommit, Star, Users } from 'lucide-react';

const LANG_COLORS = {
    Python: '#3776AB',
    JavaScript: '#F7DF1E',
    TypeScript: '#3178C6',
    Java: '#b07219',
    'C++': '#f34b7d',
    C: '#555555',
    'C#': '#178600',
    Go: '#00ADD8',
    Rust: '#dea584',
    Ruby: '#701516',
    PHP: '#4F5D95',
    Swift: '#F05138',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Shell: '#89e051',
};

/**
 * GitHubStats — Combines reliable native GitHub repository analytics (KPIs, language
 * distribution, and repository impact bars) with cleanly framed external widgets.
 * Failed third-party widgets unmount cleanly without leaving skeleton boxes.
 * @param {{ username: string, userId?: string|number, data?: object }} props - Component props
 * @returns {JSX.Element|null} GitHub stats dashboard
 */
export default function GitHubStats({ username, userId, data }) {
    const [failedWidgets, setFailedWidgets] = useState({});

    const topRepos = useMemo(
        () => (Array.isArray(data?.top_repos) ? data.top_repos : []),
        [data]
    );

    const { totalStars, totalCommits, maxActivity, languages } = useMemo(() => {
        let stars = 0;
        let commits = 0;
        let maxAct = 1;
        const langCounts = {};

        topRepos.forEach((repo) => {
            const s = Number(repo.stars || 0);
            const c = Number(repo.total_commits || 0);
            stars += s;
            commits += c;
            maxAct = Math.max(maxAct, s + c);
            if (repo.language) {
                langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
            }
        });

        const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
        const langList = Object.entries(langCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => ({
                name,
                count,
                pct: Math.round((count / totalLangRepos) * 100),
                color: LANG_COLORS[name] || '#818cf8',
            }));

        return { totalStars: stars, totalCommits: commits, maxActivity: maxAct, languages: langList };
    }, [topRepos]);

    if (!username) return null;

    const markFailed = (key) => {
        setFailedWidgets((prev) => ({ ...prev, [key]: true }));
    };

    const handleLoaded = (e) => {
        e.target.classList.remove('opacity-0');
        e.target.parentElement?.classList.remove('img-placeholder');
    };

    const encodedUser = encodeURIComponent(username);
    const pairWidgets = [
        {
            key: 'stats',
            title: 'GitHub Overview',
            src: `https://github-readme-stats.vercel.app/api?username=${encodedUser}&show_icons=true&theme=github_dark&bg_color=111114&border_color=27272a&hide_border=true&count_private=true`,
            alt: 'GitHub Stats',
        },
        {
            key: 'streak',
            title: 'Contribution Streak',
            src: `https://github-readme-streak-stats.herokuapp.com?user=${encodedUser}&theme=github-dark-blue&background=111114&border=27272a&hide_border=true`,
            alt: 'GitHub Streak',
        },
        {
            key: 'langs',
            title: 'Top Languages (All Repos)',
            src: `https://github-readme-stats.vercel.app/api/top-langs/?username=${encodedUser}&layout=compact&theme=github_dark&bg_color=111114&hide_border=true&langs_count=8`,
            alt: 'Top Languages',
        },
        {
            key: 'leetcode',
            title: 'LeetCode Activity',
            src: `https://leetcard.jacoblin.cool/${encodedUser}?theme=dark&font=Inter&ext=heatmap`,
            alt: 'LeetCode Stats',
        },
    ].filter((w) => !failedWidgets[w.key]);

    const kpis = [
        { label: 'Public Repos', value: data?.public_repos ?? 0, icon: FolderGit2, color: 'text-indigo-400' },
        { label: 'Top Repo Stars', value: totalStars, icon: Star, color: 'text-amber-400' },
        { label: 'Top Repo Commits', value: totalCommits, icon: GitCommit, color: 'text-emerald-400' },
        { label: 'Followers', value: data?.followers ?? 0, icon: Users, color: 'text-cyan-400' },
    ];

    return (
        <div className="w-full space-y-6">
            <style>
                {`
                @keyframes pulse-bg {
                    0% { background-color: rgba(255, 255, 255, 0.02); }
                    50% { background-color: rgba(255, 255, 255, 0.05); }
                    100% { background-color: rgba(255, 255, 255, 0.02); }
                }
                .img-placeholder {
                    animation: pulse-bg 2s infinite ease-in-out;
                    min-height: 110px;
                }
                `}
            </style>

            {/* Native KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div
                            key={kpi.label}
                            className="p-4 rounded-xl bg-[#111114] border border-zinc-800/90 flex items-center justify-between"
                        >
                            <div>
                                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                                    {kpi.label}
                                </p>
                                <p className="text-2xl font-bold font-mono text-zinc-100 mt-1">
                                    {Number(kpi.value).toLocaleString()}
                                </p>
                            </div>
                            <div className={`w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center ${kpi.color}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Native Repository Impact & Language Breakdown */}
            {topRepos.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Repository Impact Bars */}
                    <div className="lg:col-span-7 p-5 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                                Repository Impact
                            </h3>
                            <span className="text-[11px] font-mono text-zinc-500">
                                Stars + Commits
                            </span>
                        </div>
                        <div className="space-y-3">
                            {topRepos.slice(0, 5).map((repo) => {
                                const stars = Number(repo.stars || 0);
                                const commits = Number(repo.total_commits || 0);
                                const widthPct = Math.max(6, Math.round(((stars + commits) / maxActivity) * 100));
                                return (
                                    <div key={repo.name} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-zinc-200 font-medium truncate pr-3">
                                                {repo.name}
                                            </span>
                                            <span className="font-mono text-zinc-400 shrink-0">
                                                ★ {stars} · {commits} commits
                                            </span>
                                        </div>
                                        <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                                                style={{ width: `${widthPct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Language Distribution */}
                    <div className="lg:col-span-5 p-5 rounded-xl bg-[#111114] border border-zinc-800/90 flex flex-col justify-between space-y-4">
                        <div>
                            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-3">
                                Primary Repo Languages
                            </h3>
                            {languages.length > 0 ? (
                                <>
                                    <div className="w-full h-2.5 rounded-full bg-zinc-900 overflow-hidden flex">
                                        {languages.map((lang) => (
                                            <div
                                                key={lang.name}
                                                style={{ width: `${lang.pct}%`, backgroundColor: lang.color }}
                                                title={`${lang.name} (${lang.pct}%)`}
                                            />
                                        ))}
                                    </div>
                                    <div className="mt-4 space-y-2">
                                        {languages.map((lang) => (
                                            <div key={lang.name} className="flex items-center justify-between text-xs">
                                                <span className="inline-flex items-center gap-2 text-zinc-300">
                                                    <span
                                                        className="w-2.5 h-2.5 rounded-full"
                                                        style={{ backgroundColor: lang.color }}
                                                    />
                                                    {lang.name}
                                                </span>
                                                <span className="font-mono text-zinc-400">
                                                    {lang.pct}%
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <p className="text-xs text-zinc-500">No primary language metadata available.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* External GitHub Widgets (dark-themed, auto-collapsing on error) */}
            {userId && !failedWidgets.ossinsight && (
                <div className="p-5 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-3">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                        OSS Insight Profile
                    </h3>
                    <div className="w-full flex justify-center img-placeholder rounded-lg overflow-hidden">
                        <img
                            src={`https://next.ossinsight.io/widgets/official/compose-user-dashboard-stats/thumbnail.png?user_id=${userId}&image_size=auto&color_scheme=dark`}
                            alt="OSS Insight Dashboard"
                            className="w-full max-w-4xl rounded-lg transition-opacity duration-500 opacity-0"
                            loading="lazy"
                            onLoad={handleLoaded}
                            onError={() => markFailed('ossinsight')}
                        />
                    </div>
                </div>
            )}

            {pairWidgets.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pairWidgets.map((widget) => (
                        <div
                            key={widget.key}
                            className="p-4 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-3"
                        >
                            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                                {widget.title}
                            </h3>
                            <div className="w-full img-placeholder rounded-lg overflow-hidden">
                                <img
                                    src={widget.src}
                                    alt={widget.alt}
                                    className="w-full rounded-lg transition-opacity duration-500 opacity-0"
                                    loading="lazy"
                                    onLoad={handleLoaded}
                                    onError={() => markFailed(widget.key)}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!failedWidgets.activity && (
                <div className="p-5 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-3">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                        Contribution Activity Graph
                    </h3>
                    <div className="w-full flex justify-center img-placeholder rounded-lg overflow-hidden">
                        <img
                            src={`https://github-readme-activity-graph.vercel.app/graph?username=${encodedUser}&bg_color=111114&color=a1a1aa&line=818cf8&point=22d3ee&area=true&hide_border=true`}
                            alt="GitHub Activity Graph"
                            className="w-full max-w-4xl rounded-lg transition-opacity duration-500 opacity-0"
                            loading="lazy"
                            onLoad={handleLoaded}
                            onError={() => markFailed('activity')}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
