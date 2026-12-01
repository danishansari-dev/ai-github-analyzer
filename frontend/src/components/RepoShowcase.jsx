import { GitCommit, Star, ExternalLink } from 'lucide-react';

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
    R: '#198CE7',
    Scala: '#c22d40',
    Lua: '#000080',
    Docker: '#384d54',
    Bash: '#4EAA25',
    Make: '#ce692b',
};

const langMap = {
    'Jupyter Notebook': 'Python',
    'Dockerfile': 'Docker',
    'Shell': 'Bash',
    'Makefile': 'Make',
};

/**
 * RepoShowcase — Displays top repositories ranked by stars and commits.
 * @param {{ repos: Array }} props - Component props
 * @returns {JSX.Element|null} Repository list
 */
function RepoShowcase({ repos }) {
    if (!repos || repos.length === 0) return null;

    return (
        <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                    Top Repositories
                </h3>
                <span className="text-[11px] font-mono text-zinc-500">
                    Ranked by stars &amp; commits
                </span>
            </div>

            <div className="divide-y divide-zinc-800/80 border border-zinc-800/80 rounded-lg overflow-hidden">
                {repos.slice(0, 5).map((repo) => {
                    const displayLang = repo.language ? (langMap[repo.language] || repo.language) : null;
                    return (
                        <a
                            key={repo.name}
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-zinc-950/40 hover:bg-zinc-900/70 transition-colors"
                        >
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-zinc-100 group-hover:text-indigo-400 transition-colors truncate">
                                        {repo.name}
                                    </span>
                                    <ExternalLink className="w-3 h-3 text-zinc-600 group-hover:text-indigo-400 shrink-0" />
                                </div>
                                {repo.description && (
                                    <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
                                        {repo.description}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-3 shrink-0 text-xs font-mono text-zinc-400">
                                {displayLang && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <span
                                            className="w-2 h-2 rounded-full"
                                            style={{ backgroundColor: LANG_COLORS[displayLang] || '#71717a' }}
                                        />
                                        <span>{displayLang}</span>
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1 text-amber-400">
                                    <Star className="w-3.5 h-3.5" />
                                    {repo.stars || 0}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <GitCommit className="w-3.5 h-3.5" />
                                    {repo.total_commits || 0}
                                </span>
                            </div>
                        </a>
                    );
                })}
            </div>
        </div>
    );
}

export default RepoShowcase;
