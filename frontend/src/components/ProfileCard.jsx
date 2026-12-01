import { Github, Twitter, Linkedin, Youtube, Globe, Mail, Twitch, Instagram, Phone, Code, BookOpen, MessageCircle, Send, ExternalLink } from 'lucide-react';

function SocialIcon({ platform, size }) {
    const props = { size, className: 'shrink-0' };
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
 * ProfileCard — Compact developer identity, social links, domains, and GitHub achievements.
 * @param {{ data: object, username: string, socialLinks?: object }} props - Component props
 * @returns {JSX.Element|null} Identity panel
 */
function ProfileCard({ data, username, socialLinks = {} }) {
    if (!data) return null;

    const { name, avatar_url, stack, badges } = data;
    const { domains, profile_tag, developer_type } = stack || {};

    const formatBadgeName = (slug) =>
        slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    const filteredSocials = Object.entries(socialLinks || {}).filter(
        ([platform]) => platform !== 'phone_display' && platform !== 'github'
    );

    return (
        <div className="space-y-5">
            {/* Avatar & Name */}
            <div className="flex items-center gap-4">
                <img
                    src={avatar_url}
                    alt={`${username}'s avatar`}
                    className="w-16 h-16 rounded-full border border-zinc-800 shrink-0 object-cover bg-zinc-900"
                />
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-bold text-zinc-50 truncate">
                            {name || username}
                        </h1>
                        {developer_type && (
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
                                {developer_type}
                            </span>
                        )}
                    </div>
                    <a
                        href={`https://github.com/${username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 text-sm font-mono text-zinc-400 hover:text-zinc-200 inline-flex items-center gap-1 transition-colors"
                    >
                        <span>@{username}</span>
                        <ExternalLink className="w-3 h-3" />
                    </a>
                    {profile_tag && (
                        <p className="mt-1 text-xs text-zinc-400 italic">“{profile_tag}”</p>
                    )}
                </div>
            </div>

            {/* Compact GitHub Metrics */}
            <div className="grid grid-cols-3 gap-2">
                {[
                    { label: 'Followers', value: data.followers || 0, href: `https://github.com/${username}?tab=followers` },
                    { label: 'Following', value: data.following || 0, href: `https://github.com/${username}?tab=following` },
                    { label: 'Repos', value: data.public_repos || 0, href: `https://github.com/${username}` },
                ].map((stat) => (
                    <a
                        key={stat.label}
                        href={stat.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2.5 rounded-lg bg-zinc-900/70 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                    >
                        <div className="text-base font-bold font-mono text-zinc-100">{stat.value}</div>
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500">{stat.label}</div>
                    </a>
                ))}
            </div>

            {/* Social Links */}
            {filteredSocials.length > 0 && (
                <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                        Links
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {filteredSocials.map(([platform, url]) => {
                            const label = platform === 'phone'
                                ? (socialLinks.phone_display || 'Phone')
                                : (SOCIAL_LABELS[platform] || platform);
                            return (
                                <a
                                    key={platform}
                                    href={url}
                                    target={platform === 'email' ? '_self' : '_blank'}
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs text-zinc-300 hover:text-zinc-100 transition-colors"
                                >
                                    <SocialIcon platform={platform} size={12} />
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
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                        DOMAINS
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                        {domains.map((domain) => (
                            <span
                                key={domain}
                                className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-300"
                            >
                                {domain}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Achievements */}
            {badges && badges.length > 0 && (
                <div>
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                        Achievements
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {badges.map((slug) => (
                            <img
                                key={slug}
                                src={`https://github.githubassets.com/images/modules/profile/achievements/${slug}-default.png`}
                                alt={formatBadgeName(slug)}
                                title={formatBadgeName(slug)}
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                className="w-9 h-9 rounded-full border border-zinc-800"
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProfileCard;
