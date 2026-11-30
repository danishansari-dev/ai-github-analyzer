import { useMemo, useState, useEffect } from 'react';

/**
 * ScoreRing component that displays a circular progress ring with a clamped score.
 * @param {{ score: number }} props - Component props
 * @returns {JSX.Element} Circular score ring
 */
const ScoreRing = ({ score }) => {
    const parsed = Number(score);
    const safeScore = Number.isFinite(parsed)
        ? Math.max(0, Math.min(100, Math.round(parsed)))
        : 0;

    const [displayRatio, setDisplayRatio] = useState(0);

    useEffect(() => {
        const raf = requestAnimationFrame(() => setDisplayRatio(safeScore));
        return () => cancelAnimationFrame(raf);
    }, [safeScore]);

    const strokeColor = useMemo(() => {
        if (safeScore <= 40) return '#e5484d';
        if (safeScore <= 69) return '#f59e0b';
        if (safeScore <= 84) return '#3b82f6';
        return '#4cc38a';
    }, [safeScore]);

    const radius = 78;
    const circumference = 2 * Math.PI * radius;

    return (
        <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 176 176">
                <circle
                    cx="88"
                    cy="88"
                    r={radius}
                    fill="none"
                    stroke="rgba(238, 240, 245, 0.08)"
                    strokeWidth="8"
                />
                <circle
                    cx="88"
                    cy="88"
                    r={radius}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (circumference * displayRatio) / 100}
                    style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
            </svg>
            <div className="z-10 flex flex-col items-center">
                <span className="font-mono text-5xl font-medium tracking-tight tabular-nums text-[#eef0f5]">
                    {safeScore}
                </span>
                <span className="font-mono text-[11px] text-[#7a8296] mt-1 tabular-nums">
                    / 100
                </span>
            </div>
        </div>
    );
};

export default ScoreRing;
