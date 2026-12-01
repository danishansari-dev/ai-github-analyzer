import { useState, useRef, useEffect } from 'react';
import { Check, Copy, ExternalLink, FileCode2, FileText } from 'lucide-react';

/**
 * ResumeBullets — ATS-ready resume bullet points grouped by project,
 * with per-bullet copy, Plain Text export, and Markdown export.
 * @param {{ resume_bullets: Array, onCopy?: (msg?: string) => void }} props - Component props
 * @returns {JSX.Element} Resume kit panel
 */
function ResumeBullets({ resume_bullets, onCopy }) {
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [copiedFormat, setCopiedFormat] = useState(null);
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const copyBullet = async (text, index) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedIndex(index);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopiedIndex(null), 2000);
            onCopy?.('Copied to clipboard');
        } catch {
            // Clipboard API may fail in insecure contexts or denied permissions
        }
    };

    const copyAllAs = async (format) => {
        const projects = resume_bullets || [];
        const text = format === 'markdown'
            ? projects
                .map((p) => `### [${p.project_name}](${p.repo_url})\n${(p.bullets || []).map((b) => `- ${b}`).join('\n')}`)
                .join('\n\n')
            : projects
                .map((p) => `${p.project_name}\n${(p.bullets || []).map((b) => `• ${b}`).join('\n')}`)
                .join('\n\n');

        try {
            await navigator.clipboard.writeText(text);
            setCopiedFormat(format);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopiedFormat(null), 2000);
            onCopy?.('Copied to clipboard');
        } catch {
            // Clipboard API may fail in insecure contexts or denied permissions
        }
    };

    return (
        <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/80">
                <div>
                    <h2 className="text-sm font-semibold text-zinc-100">
                        ATS-Ready Resume Bullets
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                        Action-oriented bullets derived from your top repositories and READMEs.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => copyAllAs('plain')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                    >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{copiedFormat === 'plain' ? 'Copied!' : 'Copy Plain Text'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => copyAllAs('markdown')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-xs font-semibold text-zinc-950 transition-colors cursor-pointer"
                    >
                        <FileCode2 className="w-3.5 h-3.5" />
                        <span>{copiedFormat === 'markdown' ? 'Copied!' : 'Copy Markdown'}</span>
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {(resume_bullets || []).map((project, projectIndex) => (
                    <div key={projectIndex} className="space-y-3">
                        <div className="flex items-center gap-2">
                            <a
                                href={project.repo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-zinc-100 hover:text-indigo-400 inline-flex items-center gap-1.5 transition-colors"
                            >
                                <span>{project.project_name}</span>
                                <ExternalLink className="w-3 h-3 text-zinc-500" />
                            </a>
                        </div>

                        <ul className="space-y-2">
                            {(project.bullets || []).map((bullet, bulletIndex) => {
                                const uniqueKey = `${projectIndex}-${bulletIndex}`;
                                const isCopied = copiedIndex === uniqueKey;
                                const charCount = bullet.length;

                                return (
                                    <li
                                        key={bulletIndex}
                                        className="group flex items-start justify-between gap-3 p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                                    >
                                        <span className="text-sm text-zinc-300 leading-relaxed">
                                            {bullet}
                                        </span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span
                                                title="ATS bullet character length (target <= 160)"
                                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                                                    charCount <= 160
                                                        ? 'bg-emerald-500/10 text-emerald-400'
                                                        : 'bg-amber-500/10 text-amber-400'
                                                }`}
                                            >
                                                {charCount}c
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => copyBullet(bullet, uniqueKey)}
                                                aria-label="Copy bullet"
                                                className="p-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                                            >
                                                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>

            {copiedFormat && !onCopy && (
                <div className="fixed bottom-6 right-6 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium z-50">
                    Copied to clipboard!
                </div>
            )}
        </div>
    );
}

export default ResumeBullets;
