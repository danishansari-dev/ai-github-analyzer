import { Star, GitCommitHorizontal, ArrowUpRight } from 'lucide-react';

// GitHub-style language colors for the small dot indicator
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
    Dockerfile: 'Docker',
    Shell: 'Bash',
    Makefile: 'Make',
};

/**
 * RepoShowcase — Displays the developer's top repositories by stars and commits.
 * @param {{ repos: Array }} props - Component props
 * @returns {JSX.Element|null}
 */
function RepoShowcase({ repos }) {
    if (!repos || repos.length === 0) return null;

    return (
        <div className="flex flex-col w-full">
            <div className="flex items-baseline justify-between mb-6">
                <div>
                    <h3 className="text-lg font-medium text-[#eef0f5]">
                        Top repositories
                    </h3>
                    <p className="text-xs text-[#7a8296] mt-1">
                        Sorted by stars and commits
                    </p>
                </div>
                <span className="font-mono text-xs text-[#7a8296] tabular-nums">
                    {Math.min(repos.length, 5)} shown
                </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {repos.slice(0, 5).map((repo) => {
                    const displayLang = repo.language ? (langMap[repo.language] || repo.language) : null;
                    return (
                        <a
                            key={repo.name}
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col p-4 rounded-xl bg-[#0b0d14] border border-[#eef0f5]/[0.08] hover:border-[#eef0f5]/[0.16] hover:bg-[#1a1e28]/60 transition-colors duration-150"
                        >
                            <div className="flex items-center justify-between gap-4 mb-1.5">
                                <span className="font-mono text-sm font-medium text-[#eef0f5] group-hover:text-[#60a5fa] transition-colors duration-150 truncate inline-flex items-center gap-1.5">
                                    {repo.name}
                                    <ArrowUpRight size={13} strokeWidth={1.5} className="text-[#7a8296] opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0" />
                                </span>
                                <div className="flex items-center gap-3 shrink-0 font-mono text-xs text-[#a3a9b8] tabular-nums">
                                    <span className="inline-flex items-center gap-1">
                                        <Star size={13} strokeWidth={1.5} className="text-[#7a8296]" />
                                        {repo.stars}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <GitCommitHorizontal size={13} strokeWidth={1.5} className="text-[#7a8296]" />
                                        {repo.total_commits || 0}
                                    </span>
                                </div>
                            </div>

                            {repo.description && (
                                <p className="text-xs text-[#a3a9b8] leading-relaxed truncate mb-3">
                                    {repo.description}
                                </p>
                            )}

                            {displayLang && (
                                <div className="flex items-center gap-2 mt-auto">
                                    <span
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: LANG_COLORS[displayLang] || '#7a8296' }}
                                    />
                                    <span className="font-mono text-[11px] text-[#7a8296]">
                                        {displayLang}
                                    </span>
                                </div>
                            )}
                        </a>
                    );
                })}
            </div>
        </div>
    );
}

export default RepoShowcase;
