import { useState, useEffect } from 'react';
import {
    Brain,
    Globe,
    Smartphone,
    Cloud,
    Database,
    Shield,
    Cpu,
    Gamepad2,
    FlaskConical,
    Compass,
} from 'lucide-react';

/**
 * Technical career role categories paired with Lucide icons.
 */
const ROLE_CATEGORIES = {
    ai_ml: {
        label: 'AI & Machine Learning',
        Icon: Brain,
        roles: ['ml_engineer', 'data_scientist', 'data_analyst', 'nlp_engineer', 'computer_vision_engineer', 'ai_researcher', 'mlops_engineer', 'prompt_engineer', 'ai_product_manager'],
    },
    web: {
        label: 'Web Development',
        Icon: Globe,
        roles: ['frontend_developer', 'backend_developer', 'full_stack_developer', 'web3_developer', 'wordpress_developer', 'jamstack_developer'],
    },
    mobile: {
        label: 'Mobile Development',
        Icon: Smartphone,
        roles: ['ios_developer', 'android_developer', 'react_native_developer', 'flutter_developer', 'cross_platform_developer'],
    },
    devops: {
        label: 'DevOps & Cloud',
        Icon: Cloud,
        roles: ['devops_engineer', 'cloud_engineer', 'site_reliability_engineer', 'platform_engineer', 'kubernetes_engineer', 'aws_specialist', 'azure_specialist', 'gcp_specialist', 'infrastructure_engineer'],
    },
    data: {
        label: 'Data Engineering',
        Icon: Database,
        roles: ['data_engineer', 'database_administrator', 'business_intelligence_engineer', 'big_data_engineer', 'etl_developer', 'analytics_engineer'],
    },
    security: {
        label: 'Security',
        Icon: Shield,
        roles: ['security_engineer', 'penetration_tester', 'security_analyst', 'devsecops_engineer', 'cryptography_engineer'],
    },
    systems: {
        label: 'Systems & Embedded',
        Icon: Cpu,
        roles: ['embedded_developer', 'firmware_engineer', 'systems_programmer', 'os_developer', 'hardware_engineer', 'iot_developer'],
    },
    specialized: {
        label: 'Specialized',
        Icon: Gamepad2,
        roles: ['game_developer', 'ar_vr_developer', 'blockchain_developer', 'smart_contract_developer', 'robotics_engineer', 'quantum_computing_engineer', 'compiler_engineer', 'graphics_engineer'],
    },
    research: {
        label: 'Research',
        Icon: FlaskConical,
        roles: ['research_engineer', 'research_scientist', 'phd_researcher', 'academic_researcher'],
    },
    product: {
        label: 'Product & Design',
        Icon: Compass,
        roles: ['technical_product_manager', 'developer_advocate', 'solutions_architect', 'technical_writer', 'ui_ux_engineer'],
    },
};

const ROLE_LABELS = {
    ml_engineer: 'ML Engineer',
    data_scientist: 'Data Scientist',
    data_analyst: 'Data Analyst',
    nlp_engineer: 'NLP Engineer',
    computer_vision_engineer: 'Computer Vision Engineer',
    ai_researcher: 'AI Researcher',
    mlops_engineer: 'MLOps Engineer',
    prompt_engineer: 'Prompt Engineer',
    ai_product_manager: 'AI Product Manager',
    frontend_developer: 'Frontend Developer',
    backend_developer: 'Backend Developer',
    full_stack_developer: 'Full Stack Developer',
    web3_developer: 'Web3 Developer',
    wordpress_developer: 'WordPress Developer',
    jamstack_developer: 'Jamstack Developer',
    ios_developer: 'iOS Developer',
    android_developer: 'Android Developer',
    react_native_developer: 'React Native Developer',
    flutter_developer: 'Flutter Developer',
    cross_platform_developer: 'Cross-Platform Developer',
    devops_engineer: 'DevOps Engineer',
    cloud_engineer: 'Cloud Engineer',
    site_reliability_engineer: 'SRE',
    platform_engineer: 'Platform Engineer',
    kubernetes_engineer: 'Kubernetes Engineer',
    aws_specialist: 'AWS Specialist',
    azure_specialist: 'Azure Specialist',
    gcp_specialist: 'GCP Specialist',
    infrastructure_engineer: 'Infrastructure Engineer',
    data_engineer: 'Data Engineer',
    database_administrator: 'DBA',
    business_intelligence_engineer: 'BI Engineer',
    big_data_engineer: 'Big Data Engineer',
    etl_developer: 'ETL Developer',
    analytics_engineer: 'Analytics Engineer',
    security_engineer: 'Security Engineer',
    penetration_tester: 'Penetration Tester',
    security_analyst: 'Security Analyst',
    devsecops_engineer: 'DevSecOps Engineer',
    cryptography_engineer: 'Cryptography Engineer',
    embedded_developer: 'Embedded Developer',
    firmware_engineer: 'Firmware Engineer',
    systems_programmer: 'Systems Programmer',
    os_developer: 'OS Developer',
    hardware_engineer: 'Hardware Engineer',
    iot_developer: 'IoT Developer',
    game_developer: 'Game Developer',
    ar_vr_developer: 'AR/VR Developer',
    blockchain_developer: 'Blockchain Developer',
    smart_contract_developer: 'Smart Contract Developer',
    robotics_engineer: 'Robotics Engineer',
    quantum_computing_engineer: 'Quantum Engineer',
    compiler_engineer: 'Compiler Engineer',
    graphics_engineer: 'Graphics Engineer',
    research_engineer: 'Research Engineer',
    research_scientist: 'Research Scientist',
    phd_researcher: 'PhD Researcher',
    academic_researcher: 'Academic Researcher',
    technical_product_manager: 'Technical PM',
    developer_advocate: 'Developer Advocate',
    solutions_architect: 'Solutions Architect',
    technical_writer: 'Technical Writer',
    ui_ux_engineer: 'UI/UX Engineer',
};

/**
 * RoleScoreCard — Displays the developer's career fit analysis grouped by track.
 * Highlights the top-scoring track with the single accent color and keeps secondary tracks neutral.
 * @param {{ scores: Record<string, number>, reasoning: string }} props
 * @returns {JSX.Element}
 */
function RoleScoreCard({ scores, reasoning }) {
    const [animated, setAnimated] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setAnimated(true), 180);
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

    const totalRolesShown = Object.values(groupedRoles).reduce((acc, roles) => acc + roles.length, 0);

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#eef0f5]/[0.08] pb-6">
                <div>
                    <h2 className="text-lg font-medium text-[#eef0f5]">
                        Top career matches
                    </h2>
                    {reasoning && (
                        <p className="text-sm text-[#a3a9b8] leading-relaxed mt-1.5 max-w-2xl">
                            {reasoning.split('.').filter(Boolean).slice(0, 2).join('. ') + '.'}
                        </p>
                    )}
                </div>
                <span className="font-mono text-xs text-[#7a8296] shrink-0 tabular-nums">
                    {totalRolesShown < 6
                        ? 'Strong evidence only'
                        : 'Scores > 25% shown'}
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                {sortedCategories.map((catKey, catIdx) => {
                    const category = ROLE_CATEGORIES[catKey];
                    const Icon = category.Icon;
                    const roles = groupedRoles[catKey].sort((a, b) => b.score - a.score);
                    const isLeadCategory = catIdx === 0;

                    return (
                        <div
                            key={catKey}
                            className="p-5 rounded-xl bg-[#0b0d14] border border-[#eef0f5]/[0.08] flex flex-col"
                        >
                            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#eef0f5]/[0.08]">
                                <Icon size={16} strokeWidth={1.5} className={isLeadCategory ? 'text-[#60a5fa]' : 'text-[#7a8296]'} />
                                <h4 className="text-xs font-medium text-[#eef0f5] truncate">
                                    {category.label}
                                </h4>
                            </div>

                            <div className="space-y-4">
                                {roles.map(({ role, score }, roleIdx) => {
                                    const isTopRole = isLeadCategory && roleIdx === 0;
                                    return (
                                        <div key={role} className="flex flex-col gap-1.5">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className={isTopRole ? 'text-[#eef0f5] font-medium' : 'text-[#a3a9b8]'}>
                                                    {ROLE_LABELS[role] || role}
                                                </span>
                                                <span className={`font-mono tabular-nums ${isTopRole ? 'text-[#60a5fa]' : 'text-[#7a8296]'}`}>
                                                    {score}%
                                                </span>
                                            </div>
                                            <div className="w-full h-1.5 rounded-sm bg-[#1a1e28] overflow-hidden">
                                                <div
                                                    className={`h-full rounded-sm transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                                        isTopRole ? 'bg-[#3b82f6]' : isLeadCategory ? 'bg-[#64748b]' : 'bg-[#4b5563]'
                                                    }`}
                                                    style={{ width: animated ? `${score}%` : '0%' }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default RoleScoreCard;
