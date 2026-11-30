import {
    Github,
    Twitter,
    Linkedin,
    Youtube,
    Globe,
    Mail,
    Twitch,
    Instagram,
    Phone,
    Code,
    BookOpen,
    MessageCircle,
    Send,
    ArrowUpRight,
    Flame,
    Plus,
} from 'lucide-react';

function SocialIcon({ platform, size = 14 }) {
    const props = { size, strokeWidth: 1.5, className: 'text-[#7a8296] group-hover:text-[#eef0f5] transition-colors duration-150 shrink-0' };
    switch (platform) {
        case 'github': return <Github {...props} />;
        case 'twitter': return <Twitter {...props} />;
        case 'linkedin': return <Linkedin {...props} />;
        case 'youtube': return <Youtube {...props} />;
        case 'twitch': return <Twitch {...props} />;
        case 'instagram': return <Instagram {...props} />;
        case 'email': return <Mail {...props} />;
        case 'phone': return <Phone {...props} />;
        case 'discord': return <MessageCircle {...props} />;
        case 'telegram': return <Send {...props} />;
        case 'medium':
        case 'devto':
        case 'hashnode': return <BookOpen {...props} />;
        case 'leetcode':
        case 'codeforces':
        case 'codechef':
        case 'hackerrank':
        case 'stackoverflow': return <Code {...props} />;
        default: return <Globe {...props} />;
    }
}

const SOCIAL_LABELS = {
    github: 'GitHub',
    twitter: 'Twitter',
    linkedin: 'LinkedIn',
    youtube: 'YouTube',
    twitch: 'Twitch',
    instagram: 'Instagram',
    website: 'Website',
    email: 'Email',
    phone: 'Phone',
    mastodon: 'Mastodon',
    leetcode: 'LeetCode',
    kaggle: 'Kaggle',
    codeforces: 'Codeforces',
    codechef: 'CodeChef',
    hackerrank: 'HackerRank',
    stackoverflow: 'Stack Overflow',
    devto: 'Dev.to',
    medium: 'Medium',
    hashnode: 'Hashnode',
    discord: 'Discord',
    telegram: 'Telegram',
    portfolio: 'Portfolio',
};

/**
 * ProfileCard — Displays the analyzed GitHub profile with metadata, domains,
 * strengths (or roast observations), and GitHub achievements.
 */
function ProfileCard({ data, username, isRoast = false, socialLinks = {} }) {
    if (!data) return null;

    const { name, avatar_url, stack, badges } = data;
    const { domains, profile_tag, developer_type } = stack || {};

    const formatBadgeName = (slug) =>
        slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    const filteredSocials = Object.entries(socialLinks || {}).filter(
        ([platform]) => platform !== 'phone_display' && platform !== 'github'
    );

    return (
        <div className="flex flex-col h-full">
            {/* Header: Avatar + Name + Type */}
            <div className="flex items-center gap-4 mb-6">
                <img
                    src={avatar_url}
                    alt={`${username}'s avatar`}
                    className="w-16 h-16 rounded-full border border-[#eef0f5]/[0.1] shrink-0 object-cover"
                />
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-lg font-medium text-[#eef0f5] truncate">
                            {name || username}
                        </h2>
                        {developer_type && (
                            <span className="px-2 py-0.5 rounded-md bg-[#1a1e28] border border-[#eef0f5]/[0.08] font-mono text-[11px] text-[#a3a9b8]">
                                {developer_type}
                            </span>
                        )}
                    </div>
                    <a
                        href={`https://github.com/${username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-[#7a8296] hover:text-[#60a5fa] transition-colors duration-150 inline-flex items-center gap-1"
                    >
                        <span>@{username}</span>
                        <ArrowUpRight size={12} strokeWidth={1.5} />
                    </a>
                </div>
            </div>

            {/* Profile Tag */}
            {profile_tag && (
                <div className="mb-6 pl-3 border-l-2 border-[#3b82f6]/60">
                    <p className="text-sm text-[#a3a9b8] leading-relaxed">
                        {profile_tag}
                    </p>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2.5 mb-6">
                <a
                    href={`https://github.com/${username}?tab=followers`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center py-3.5 rounded-lg bg-[#0b0d14] border border-[#eef0f5]/[0.08] hover:border-[#eef0f5]/[0.16] transition-colors duration-150"
                >
                    <span className="font-mono text-lg font-medium text-[#eef0f5] tabular-nums leading-none mb-1.5">
                        {data.followers || 0}
                    </span>
                    <span className="text-xs text-[#7a8296]">Followers</span>
                </a>
                <a
                    href={`https://github.com/${username}?tab=following`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center py-3.5 rounded-lg bg-[#0b0d14] border border-[#eef0f5]/[0.08] hover:border-[#eef0f5]/[0.16] transition-colors duration-150"
                >
                    <span className="font-mono text-lg font-medium text-[#eef0f5] tabular-nums leading-none mb-1.5">
                        {data.following || 0}
                    </span>
                    <span className="text-xs text-[#7a8296]">Following</span>
                </a>
                <a
                    href={`https://github.com/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center py-3.5 rounded-lg bg-[#0b0d14] border border-[#eef0f5]/[0.08] hover:border-[#eef0f5]/[0.16] transition-colors duration-150"
                >
                    <span className="font-mono text-lg font-medium text-[#eef0f5] tabular-nums leading-none mb-1.5">
                        {data.public_repos || 0}
                    </span>
                    <span className="text-xs text-[#7a8296]">Repos</span>
                </a>
            </div>

            {/* Sections */}
            <div className="space-y-6">
                {/* Social Links */}
                {filteredSocials.length > 0 && (
                    <div>
                        <p className="text-xs font-medium text-[#7a8296] mb-2.5">Socials</p>
                        <div className="flex flex-wrap gap-2">
                            {filteredSocials.map(([platform, url]) => {
                                const label =
                                    platform === 'phone'
                                        ? socialLinks['phone_display'] || 'Phone'
                                        : SOCIAL_LABELS[platform] || platform;

                                return (
                                    <a
                                        key={platform}
                                        href={url}
                                        target={platform === 'email' ? '_self' : '_blank'}
                                        rel="noopener noreferrer"
                                        className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1a1e28] border border-[#eef0f5]/[0.08] hover:border-[#eef0f5]/[0.16] transition-colors duration-150 text-xs text-[#a3a9b8] hover:text-[#eef0f5]"
                                    >
                                        <SocialIcon platform={platform} size={13} />
                                        <span>{label}</span>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Domains */}
                {domains && domains.length > 0 && (
                    <div>
                        <h3 className="text-xs font-medium text-[#7a8296] mb-2.5">Domains</h3>
                        <div className="flex flex-wrap gap-1.5">
                            {domains.map((domain) => (
                                <span
                                    key={domain}
                                    className="px-2.5 py-1 rounded-md bg-[#1a1e28] border border-[#eef0f5]/[0.08] font-mono text-[11px] text-[#a3a9b8]"
                                >
                                    {domain}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Strengths / Roast */}
                {stack?.strengths?.length > 0 && (
                    <div>
                        <p className="text-xs font-medium text-[#7a8296] mb-2.5 inline-flex items-center gap-1.5">
                            {isRoast && <Flame size={13} strokeWidth={1.5} className="text-[#e5484d]" />}
                            <span>{isRoast ? 'Roast' : 'Strengths'}</span>
                        </p>
                        <ul className="space-y-2">
                            {stack.strengths.map((s, i) => (
                                <li key={i} className="text-xs text-[#a3a9b8] leading-relaxed flex items-start gap-2">
                                    <Plus
                                        size={13}
                                        strokeWidth={1.75}
                                        className={`mt-0.5 shrink-0 ${isRoast ? 'text-[#e5484d]' : 'text-[#4cc38a]'}`}
                                    />
                                    <span>{s}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Badges */}
                {badges && badges.length > 0 && (
                    <div>
                        <h3 className="text-xs font-medium text-[#7a8296] mb-2.5">Achievements</h3>
                        <div className="flex flex-wrap gap-2">
                            {badges.map((slug) => (
                                <div key={slug} className="relative group">
                                    <img
                                        src={`https://github.githubassets.com/images/modules/profile/achievements/${slug}-default.png`}
                                        alt={formatBadgeName(slug)}
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                        className="w-10 h-10 rounded-full border border-[#eef0f5]/[0.08] hover:border-[#eef0f5]/[0.2] transition-colors duration-150 cursor-pointer"
                                    />
                                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-[#1a1e28] border border-[#eef0f5]/[0.1] text-[#eef0f5] font-mono text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-10">
                                        {formatBadgeName(slug)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ProfileCard;
