import { useState } from 'react';

/**
 * GitHubStats — Displays GitHub readme-style stat widgets (stats, streak, top langs,
 * LeetCode, activity graph, OSS Insight). Removes failed widgets cleanly so no empty
 * skeleton placeholders remain.
 * @param {{ username: string, userId?: string|number }} props - Component props
 * @returns {JSX.Element|null} Stats grid
 */
export default function GitHubStats({ username, userId }) {
    const [failedWidgets, setFailedWidgets] = useState({});

    if (!username) return null;

    const markFailed = (key) => {
        setFailedWidgets((prev) => ({ ...prev, [key]: true }));
    };

    const handleLoaded = (e) => {
        e.target.classList.remove('opacity-0');
        e.target.parentElement?.classList.remove('img-placeholder');
    };

    const pairWidgets = [
        {
            key: 'stats',
            src: `https://github-readme-stats.vercel.app/api?username=${encodeURIComponent(username)}&show_icons=true&theme=radical&count_private=true`,
            alt: 'GitHub Stats',
        },
        {
            key: 'streak',
            src: `https://github-readme-streak-stats.herokuapp.com?user=${encodeURIComponent(username)}&theme=radical`,
            alt: 'GitHub Streak',
        },
        {
            key: 'langs',
            src: `https://github-readme-stats.vercel.app/api/top-langs/?username=${encodeURIComponent(username)}&layout=compact&theme=radical&langs_count=8`,
            alt: 'Top Languages',
        },
        {
            key: 'leetcode',
            src: `https://leetcard.jacoblin.cool/${encodeURIComponent(username)}?theme=radical&font=Karma&ext=heatmap`,
            alt: 'LeetCode Stats',
        },
    ].filter((w) => !failedWidgets[w.key]);

    return (
        <div className="w-full flex flex-col items-center gap-6 p-6">
            <style>
                {`
                @keyframes pulse-bg {
                    0% { background-color: rgba(255, 255, 255, 0.03); }
                    50% { background-color: rgba(255, 255, 255, 0.08); }
                    100% { background-color: rgba(255, 255, 255, 0.03); }
                }
                .img-placeholder {
                    animation: pulse-bg 2s infinite ease-in-out;
                    min-height: 120px;
                }
                `}
            </style>

            {/* OSS Insight Dashboard — full width */}
            {userId && !failedWidgets.ossinsight && (
                <div className="w-full flex justify-center img-placeholder rounded-xl">
                    <img
                        src={`https://next.ossinsight.io/widgets/official/compose-user-dashboard-stats/thumbnail.png?user_id=${userId}&image_size=auto&color_scheme=dark`}
                        alt="OSS Insight Dashboard"
                        className="w-full max-w-4xl rounded-xl transition-opacity duration-500 opacity-0"
                        loading="lazy"
                        onLoad={handleLoaded}
                        onError={() => markFailed('ossinsight')}
                    />
                </div>
            )}

            {/* Paired stats grid — automatically reflows when any third-party widget fails */}
            {pairWidgets.length > 0 && (
                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pairWidgets.map((widget) => (
                        <div key={widget.key} className="w-full img-placeholder rounded-xl">
                            <img
                                src={widget.src}
                                alt={widget.alt}
                                className="w-full rounded-xl transition-opacity duration-500 opacity-0"
                                loading="lazy"
                                onLoad={handleLoaded}
                                onError={() => markFailed(widget.key)}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Activity Graph — full width */}
            {!failedWidgets.activity && (
                <div className="w-full flex justify-center img-placeholder rounded-xl">
                    <img
                        src={`https://github-readme-activity-graph.vercel.app/graph?username=${encodeURIComponent(username)}&theme=react-dark&hide_border=true&area=true`}
                        alt="GitHub Activity Graph"
                        className="w-full max-w-4xl rounded-xl transition-opacity duration-500 opacity-0"
                        loading="lazy"
                        onLoad={handleLoaded}
                        onError={() => markFailed('activity')}
                    />
                </div>
            )}
        </div>
    );
}
