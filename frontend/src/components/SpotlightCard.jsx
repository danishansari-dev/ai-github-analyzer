import React from 'react';

/**
 * Surface card container using the Ink neutral ramp and hairline border.
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} [props.className=''] - Additional CSS classes
 * @param {Object} [props.style={}] - Inline styles
 * @returns {JSX.Element}
 */
const SpotlightCard = ({ children, className = '', style = {} }) => {
    return (
        <div
            style={style}
            className={`relative rounded-2xl border border-[#eef0f5]/[0.08] bg-[#11141c] overflow-hidden transition-colors duration-150 hover:border-[#eef0f5]/[0.14] ${className}`}
        >
            <div className="relative z-10 h-full flex flex-col flex-1">
                {children}
            </div>
        </div>
    );
};

export default SpotlightCard;
