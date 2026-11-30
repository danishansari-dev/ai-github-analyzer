import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

const steps = [
    { label: 'Fetch profile', message: 'Reading GitHub profile' },
    { label: 'Scan repos', message: 'Scanning repositories and READMEs' },
    { label: 'Analyze stack', message: 'Mapping languages and project depth' },
    { label: 'Build dossier', message: 'Compiling role-fit scores and bullets' },
];

/**
 * Full-screen loading state shown while the backend runs GitHub + LLM analysis.
 * @returns {JSX.Element}
 */
function LoadingScreen() {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[100] bg-[#0b0d14] flex flex-col items-center justify-center gap-10 px-6">
            {/* Single-accent spinner */}
            <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-2 border-[#eef0f5]/[0.08]" />
                <div
                    className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#3b82f6] animate-spin"
                    style={{ animationDuration: '0.9s' }}
                />
            </div>

            {/* Step timeline */}
            <div className="flex items-start relative w-full max-w-xl px-4">
                {steps.map((step, i) => (
                    <div key={i} className="flex flex-col items-center relative flex-1 min-w-[72px]">
                        {i < steps.length - 1 && (
                            <div className="absolute top-[11px] left-[50%] w-full h-px z-0 bg-[#eef0f5]/[0.08]">
                                <div
                                    className="h-full bg-[#3b82f6] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                    style={{ width: currentStep > i ? '100%' : '0%' }}
                                />
                            </div>
                        )}

                        <div
                            className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center border transition-colors duration-200 ${
                                currentStep > i
                                    ? 'bg-[#3b82f6] border-[#3b82f6] text-white'
                                    : currentStep === i
                                    ? 'bg-[#11141c] border-[#3b82f6]'
                                    : 'bg-[#0b0d14] border-[#eef0f5]/[0.14]'
                            }`}
                        >
                            {currentStep > i ? (
                                <Check size={12} strokeWidth={2} />
                            ) : (
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        currentStep === i ? 'bg-[#3b82f6]' : 'bg-[#7a8296]/40'
                                    }`}
                                />
                            )}
                        </div>

                        <p
                            className={`mt-2.5 font-mono text-[11px] text-center px-1 transition-colors duration-200 ${
                                currentStep >= i ? 'text-[#eef0f5]' : 'text-[#7a8296]'
                            }`}
                        >
                            {step.label}
                        </p>
                    </div>
                ))}
            </div>

            {/* Active status & progress */}
            <div className="flex flex-col items-center gap-3">
                <p className="text-sm text-[#a3a9b8]">
                    {steps[currentStep]?.message || 'Finalizing'}
                </p>
                <div className="w-64 sm:w-80 h-1 bg-[#1a1e28] rounded-sm overflow-hidden">
                    <div
                        className="h-full bg-[#3b82f6] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                    />
                </div>
            </div>

            <p className="font-mono text-xs text-[#7a8296]">
                Analysis by Groq LLaMA 3.3 70B
            </p>
        </div>
    );
}

export default LoadingScreen;
