import { useState, useEffect } from 'react';
import { ROLE_LABELS } from '../lib/roleLabels';

const ROLE_CATEGORIES = {
    ai_ml: {
        label: 'AI & Machine Learning',
        color: '#a78bfa',
        roles: ['ml_engineer', 'data_scientist', 'data_analyst', 'nlp_engineer', 'computer_vision_engineer', 'ai_researcher', 'mlops_engineer', 'prompt_engineer', 'ai_product_manager']
    },
    web: {
        label: 'Web Development',
        color: '#60a5fa',
        roles: ['frontend_developer', 'backend_developer', 'full_stack_developer', 'web3_developer', 'wordpress_developer', 'jamstack_developer']
    },
    mobile: {
        label: 'Mobile Development',
        color: '#34d399',
        roles: ['ios_developer', 'android_developer', 'react_native_developer', 'flutter_developer', 'cross_platform_developer']
    },
    devops: {
        label: 'DevOps & Cloud',
        color: '#22d3ee',
        roles: ['devops_engineer', 'cloud_engineer', 'site_reliability_engineer', 'platform_engineer', 'kubernetes_engineer', 'aws_specialist', 'azure_specialist', 'gcp_specialist', 'infrastructure_engineer']
    },
    data: {
        label: 'Data Engineering',
        color: '#fbbf24',
        roles: ['data_engineer', 'database_administrator', 'business_intelligence_engineer', 'big_data_engineer', 'etl_developer', 'analytics_engineer']
    },
    security: {
        label: 'Security',
        color: '#f87171',
        roles: ['security_engineer', 'penetration_tester', 'security_analyst', 'devsecops_engineer', 'cryptography_engineer']
    },
    systems: {
        label: 'Systems & Embedded',
        color: '#94a3b8',
        roles: ['embedded_developer', 'firmware_engineer', 'systems_programmer', 'os_developer', 'hardware_engineer', 'iot_developer']
    },
    specialized: {
        label: 'Specialized',
        color: '#f472b6',
        roles: ['game_developer', 'ar_vr_developer', 'blockchain_developer', 'smart_contract_developer', 'robotics_engineer', 'quantum_computing_engineer', 'compiler_engineer', 'graphics_engineer']
    },
    research: {
        label: 'Research',
        color: '#818cf8',
        roles: ['research_engineer', 'research_scientist', 'phd_researcher', 'academic_researcher']
    },
    product: {
        label: 'Product & Design',
        color: '#fb923c',
        roles: ['technical_product_manager', 'developer_advocate', 'solutions_architect', 'technical_writer', 'ui_ux_engineer']
    }
};

/**
 * RoleScoreCard — Categorized career role fit matrix with hiring reasoning.
 * @param {{ scores: Record<string, number>, reasoning: string }} props - Component props
 * @returns {JSX.Element} Role fit matrix
 */
function RoleScoreCard({ scores, reasoning }) {
    const [animated, setAnimated] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setAnimated(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const groupedRoles = {};
    Object.entries(scores || {}).forEach(([role, score]) => {
        if (score <= 25) return;
        const categoryKey = Object.keys(ROLE_CATEGORIES).find((cat) =>
            ROLE_CATEGORIES[cat].roles.includes(role)
        );
        if (categoryKey) {
            if (!groupedRoles[categoryKey]) groupedRoles[categoryKey] = [];
            groupedRoles[categoryKey].push({ role, score });
        }
    });

    const sortedCategories = Object.keys(groupedRoles).sort((a, b) => {
        const maxA = Math.max(...groupedRoles[a].map((r) => r.score));
        const maxB = Math.max(...groupedRoles[b].map((r) => r.score));
        return maxB - maxA;
    });

    return (
        <div className="space-y-6">
            <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90">
                <h2 className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-2">
                    TOP CAREER MATCHES
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl">
                    {reasoning || 'Role fit scores are derived from repository languages, frameworks, and project complexity.'}
                </p>
            </div>

            {sortedCategories.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#111114] border border-zinc-800/90 text-sm text-zinc-500">
                    No career roles scored above 25% evidence threshold.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sortedCategories.map((catKey) => {
                        const category = ROLE_CATEGORIES[catKey];
                        const roles = groupedRoles[catKey].sort((a, b) => b.score - a.score);

                        return (
                            <div
                                key={catKey}
                                className="p-5 rounded-xl bg-[#111114] border border-zinc-800/90 flex flex-col"
                            >
                                <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800/80">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                                        {category.label}
                                    </h4>
                                    <span className="text-[11px] font-mono text-zinc-500">
                                        {roles.length}
                                    </span>
                                </div>

                                <div className="space-y-3.5">
                                    {roles.map(({ role, score }) => (
                                        <div key={role} className="space-y-1.5">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-zinc-300">
                                                    {ROLE_LABELS[role] || role}
                                                </span>
                                                <span className="font-mono font-semibold" style={{ color: category.color }}>
                                                    {score}%
                                                </span>
                                            </div>
                                            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-700 ease-out"
                                                    style={{
                                                        width: animated ? `${score}%` : '0%',
                                                        backgroundColor: category.color,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default RoleScoreCard;
