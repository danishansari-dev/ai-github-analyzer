import { useState, useEffect } from 'react';
import { Check, Loader2 } from 'lucide-react';

const STEPS = [
    { label: 'Fetching GitHub profile & repositories' },
    { label: 'Reading project READMEs & tech stack' },
    { label: 'Scoring 60+ career roles with AI' },
    { label: 'Generating ATS resume bullets' },
];

/**
 * LoadingScreen — Minimalist step-progress indicator while backend analysis runs.
 * @param {{ username?: string, isRoast?: boolean }} props - Component props
 * @returns {JSX.Element} Loading view
 */
function LoadingScreen({ username, isRoast = false }) {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4">
            <div className="w-full max-w-md p-7 rounded-2xl bg-[#111114] border border-zinc-800">
                <div className="flex items-center gap-3 mb-6">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                        isRoast
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                            : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                    }`}>
                        <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold text-zinc-100">
                            {isRoast ? 'Preparing Roast Dossier' : 'Analyzing Developer Profile'}
                        </h2>
                        {username && (
                            <p className="text-xs font-mono text-zinc-400">@{username}</p>
                        )}
                    </div>
                </div>

                <div className="space-y-3">
                    {STEPS.map((step, i) => {
                        const isDone = currentStep > i;
                        const isActive = currentStep === i;
                        return (
                            <div
                                key={step.label}
                                className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs transition-colors ${
                                    isActive
                                        ? 'bg-zinc-900 border-zinc-700 text-zinc-100'
                                        : isDone
                                            ? 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400'
                                            : 'border-transparent text-zinc-600'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                    isDone
                                        ? 'bg-emerald-500/20 text-emerald-400'
                                        : isActive
                                            ? 'bg-indigo-500/20 text-indigo-400'
                                            : 'bg-zinc-800 text-zinc-600'
                                }`}>
                                    {isDone ? (
                                        <Check className="w-3 h-3" />
                                    ) : (
                                        <span className="font-mono text-[10px]">{i + 1}</span>
                                    )}
                                </div>
                                <span>{step.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default LoadingScreen;
