import { useMemo, useId, useState, useEffect } from 'react';

/**
 * ScoreRing — Crisp circular score indicator with clamped 0..100 value and mount animation.
 * @param {{ score: number, size?: number }} props - Component props
 * @returns {JSX.Element} Circular score ring
 */
const ScoreRing = ({ score, size = 128 }) => {
    const parsed = Number(score);
    const safeScore = Number.isFinite(parsed)
        ? Math.max(0, Math.min(100, Math.round(parsed)))
        : 0;

    const [displayRatio, setDisplayRatio] = useState(0);

    useEffect(() => {
        const raf = requestAnimationFrame(() => setDisplayRatio(safeScore));
        return () => cancelAnimationFrame(raf);
    }, [safeScore]);

    const getScoreColors = useMemo(() => (value) => {
        if (value <= 40) return { from: '#fb923c', to: '#ef4444' };
        if (value <= 69) return { from: '#facc15', to: '#f59e0b' };
        if (value <= 84) return { from: '#34d399', to: '#10b981' };
        return { from: '#818cf8', to: '#22d3ee' };
    }, []);

    const { from: scoreFrom, to: scoreTo } = getScoreColors(safeScore);
    const gradientId = useId();

    const center = size / 2;
    const strokeWidth = 8;
    const radius = center - strokeWidth;
    const circumference = 2 * Math.PI * radius;

    return (
        <div
            className="relative flex items-center justify-center shrink-0"
            style={{ width: size, height: size }}
        >
            <svg className="absolute inset-0 w-full h-full -rotate-90">
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={scoreFrom} />
                        <stop offset="100%" stopColor={scoreTo} />
                    </linearGradient>
                </defs>
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    className="stroke-zinc-800"
                    strokeWidth={strokeWidth}
                />
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (circumference * displayRatio) / 100}
                    style={{ transition: 'stroke-dashoffset 0.9s ease-out' }}
                />
            </svg>
            <div className="z-10 flex flex-col items-center">
                <span className="text-3xl font-bold font-mono tracking-tight" style={{ color: scoreFrom }}>
                    {safeScore}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                    Score
                </span>
            </div>
        </div>
    );
};

export default ScoreRing;
