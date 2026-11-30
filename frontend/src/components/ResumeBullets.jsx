import { useState, useRef, useEffect } from 'react';
import { Copy, Check, ArrowUpRight } from 'lucide-react';

/**
 * ResumeBullets — Renders generated resume bullet points grouped by project,
 * each with individual copy buttons and a global "Copy all" action.
 * @param {{ resume_bullets: Array, onCopy?: () => void }} props - Component props
 * @returns {JSX.Element} Resume bullets section
 */
function ResumeBullets({ resume_bullets, onCopy }) {
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [copiedAll, setCopiedAll] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    /**
     * Copies a single bullet to the clipboard and shows a checkmark for 2 seconds.
     * @param {string} text - The bullet text to copy
     * @param {string} index - Compound index like "0-1"
     */
    const copyBullet = async (text, index) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedIndex(index);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopiedIndex(null), 2000);
            onCopy?.();
        } catch {
            // Clipboard API may fail in insecure contexts or denied permissions
        }
    };

    /**
     * Copies every bullet across all projects as a single plain-text block.
     */
    const copyAll = async () => {
        const allText = (resume_bullets || [])
            .map((project) => {
                const header = `${project.project_name}`;
                const bullets = (project.bullets || []).map((b) => `• ${b}`).join('\n');
                return `${header}\n${bullets}`;
            })
            .join('\n\n');

        try {
            await navigator.clipboard.writeText(allText);
            setCopiedAll(true);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopiedAll(false), 2000);
            onCopy?.();
        } catch {
            // Clipboard API may fail in insecure contexts or denied permissions
        }
    };

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-lg font-medium text-[#eef0f5]">Resume bullets</h2>
                    <p className="text-xs text-[#7a8296] mt-1">
                        Ready to paste into a CV or project summary
                    </p>
                </div>
                <button
                    type="button"
                    onClick={copyAll}
                    className="h-9 px-3.5 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/[0.08] text-xs font-medium text-[#eef0f5] hover:border-[#eef0f5]/[0.16] transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                >
                    {copiedAll ? (
                        <>
                            <Check size={14} strokeWidth={1.5} className="text-[#4cc38a]" />
                            <span>Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy size={14} strokeWidth={1.5} className="text-[#7a8296]" />
                            <span>Copy all bullets</span>
                        </>
                    )}
                </button>
            </div>

            <div className="space-y-8">
                {(resume_bullets || []).map((project, projectIndex) => (
                    <div key={projectIndex}>
                        <h3 className="font-mono text-sm font-medium text-[#eef0f5] mb-3">
                            <a
                                href={project.repo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-[#60a5fa] transition-colors duration-150"
                            >
                                <span>{project.project_name}</span>
                                <ArrowUpRight size={13} strokeWidth={1.5} className="text-[#7a8296]" />
                            </a>
                        </h3>

                        <ul className="space-y-3">
                            {(project.bullets || []).map((bullet, bulletIndex) => {
                                const uniqueKey = `${projectIndex}-${bulletIndex}`;
                                const isCopied = copiedIndex === uniqueKey;

                                return (
                                    <li
                                        key={bulletIndex}
                                        className="group flex items-start gap-3 pl-3.5 border-l-2 border-[#eef0f5]/[0.1] hover:border-[#3b82f6] transition-colors duration-150"
                                    >
                                        <span className="flex-1 text-sm text-[#a3a9b8] leading-relaxed">
                                            {bullet}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => copyBullet(bullet, uniqueKey)}
                                            className="shrink-0 mt-0.5 px-2 py-1 rounded-md text-xs font-mono text-[#7a8296] hover:text-[#eef0f5] hover:bg-[#1a1e28] opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                                        >
                                            {isCopied ? 'Copied' : 'Copy'}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>

            {copiedAll && !onCopy && (
                <div className="fixed bottom-6 right-6 px-4 py-2 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/[0.14] text-[#eef0f5] text-xs font-mono z-50">
                    Copied to clipboard
                </div>
            )}
        </div>
    );
}

export default ResumeBullets;
