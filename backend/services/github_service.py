import os
import requests
import re
from typing import Dict, List, Any, Optional
from concurrent.futures import ThreadPoolExecutor
from github import Github, GithubException, UnknownObjectException, RateLimitExceededException
from dotenv import load_dotenv

# Load local .env only outside Vercel — never ship secrets via uploaded .env files
if os.getenv("VERCEL") != "1":
    load_dotenv()


class GitHubService:
    """
    Service to interact with the GitHub API using PyGithub.
    This service handles profile fetching, repositories, and README content.
    """

    def __init__(self):
        # Strip whitespace — Vercel/CLI env injection can leave trailing \r\n.
        raw = os.getenv("GITHUB_TOKEN")
        self.token = raw.strip() if raw else None
        if not self.token:
            print("Warning: GITHUB_TOKEN not found in environment variables. Rate limits will be severely restricted.")
            self.g = Github()
        else:
            self.g = Github(self.token)

    def get_user_profile(self, username: str) -> Dict[str, Any]:
        """
        Fetches basic profile information for a GitHub user.
        @param username - The GitHub username to fetch
        @returns A dictionary containing profile details
        @throws ValueError if the user is not found
        """
        try:
            user = self.g.get_user(username)
            return {
                "name": user.name,
                "bio": user.bio,
                "avatar_url": user.avatar_url,
                "public_repos": user.public_repos,
                "followers": user.followers,
                "following": user.following,
                "html_url": user.html_url,
                "github_user_id": user.id,
                "_user_obj": user,
            }
        except UnknownObjectException:
            raise ValueError(f"User '{username}' not found.")
        except RateLimitExceededException:
            raise Exception("GitHub API rate limit exceeded. Please try again later.")
        except GithubException as e:
            raise Exception(f"GitHub API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Network or unexpected error while fetching profile: {str(e)}")

    def get_user_repos(self, username: str, user_obj: Any = None) -> List[Dict[str, Any]]:
        """
        Fetches and sorts the top repositories for a user.
        Caps pagination at 100 owned repos to prevent timeouts on large accounts,
        fetches commit counts for the top 10 by stars, and returns the top 5 by combined score.
        @param username - The GitHub username
        @param user_obj - Optional pre-fetched PyGithub NamedUser object
        @returns List of top 5 repository dictionaries
        """
        try:
            user = user_obj or self.g.get_user(username)
            repos = user.get_repos(type="owner", sort="updated")

            safe_repos = []
            if repos:
                # Cap at 100 repos so accounts with 1000+ repos don't exhaust timeouts/rate limits
                for idx, repo in enumerate(repos):
                    if idx >= 100:
                        break
                    try:
                        # Trigger property access to catch 451 DMCA-blocked repos early
                        _ = repo.stargazers_count
                        safe_repos.append(repo)
                    except Exception as e:
                        print(f"Skipping repo due to error (possibly DMCA 451): {e}")
                        continue

            sorted_repos = sorted(safe_repos, key=lambda x: x.stargazers_count, reverse=True)[:10]

            def fetch_repo_details(repo) -> Dict[str, Any]:
                total_commits = 0
                try:
                    headers = {}
                    if self.token:
                        headers["Authorization"] = f"token {self.token}"
                    req_url = f"https://api.github.com/repos/{repo.full_name}/commits?per_page=1"
                    res = requests.head(req_url, headers=headers, timeout=5)
                    if res.status_code == 200:
                        link_header = res.headers.get("Link")
                        if link_header:
                            match = re.search(r'page=(\d+)>; rel="last"', link_header)
                            if match:
                                total_commits = int(match.group(1))
                        else:
                            # 200 without Link header means a non-empty repo with 1 commit
                            total_commits = 1
                except Exception as e:
                    print(f"Failed to fetch commit count for {repo.name}: {e}")

                topics = []
                try:
                    topics = repo.get_topics() or []
                except Exception:
                    pass

                return {
                    "name": repo.name,
                    "description": repo.description,
                    "language": repo.language,
                    "stargazers_count": repo.stargazers_count,
                    "total_commits": total_commits,
                    "html_url": repo.html_url,
                    "topics": topics,
                    "combined_score": (repo.stargazers_count * 2) + total_commits
                }

            repo_list = []
            with ThreadPoolExecutor(max_workers=10) as executor:
                results = executor.map(fetch_repo_details, sorted_repos or [])
                for r in results:
                    repo_list.append(r)

            repo_list.sort(key=lambda x: x.get("combined_score", 0), reverse=True)
            return repo_list[:5]
        except UnknownObjectException:
            raise ValueError(f"User '{username}' not found.")
        except RateLimitExceededException:
            raise Exception("GitHub API rate limit exceeded.")
        except Exception as e:
            raise Exception(f"Error fetching repositories: {str(e)}")

    def get_repo_readme(self, username: str, repo_name: str) -> str:
        """
        Gets the README content for a specific repository.
        @param username - The owner of the repository
        @param repo_name - The name of the repository
        @returns README content as a plain text string, or empty string if not found
        """
        try:
            repo = self.g.get_repo(f"{username}/{repo_name}")
            readme_content = repo.get_readme()
            return readme_content.decoded_content.decode('utf-8', errors='ignore')
        except UnknownObjectException:
            return ""
        except RateLimitExceededException:
            raise Exception("GitHub API rate limit exceeded.")
        except Exception:
            return ""

    def get_top_repos_with_readme(self, username: str, top_repos: Optional[List[Dict[str, Any]]] = None) -> List[Dict[str, Any]]:
        """
        Combines repository info and README content for the top 3 repositories.
        @param username - The GitHub username
        @param top_repos - Pre-fetched list of repositories (optional)
        @returns List of top 3 repositories with their README content
        """
        if top_repos is None:
            top_repos = self.get_user_repos(username) or []

        top_3 = [dict(r) for r in top_repos[:3]]

        def fetch_readme(repo):
            repo["readme"] = self.get_repo_readme(username, repo["name"])
            return repo

        with ThreadPoolExecutor(max_workers=3) as executor:
            top_3 = list(executor.map(fetch_readme, top_3))

        return top_3

    def get_user_badges(self, username: str) -> list:
        """
        Checks which GitHub achievement badges a user has unlocked.
        Uses unauthenticated HEAD requests against the public profile achievements tab.
        @param username - The GitHub username to check
        @returns List of unlocked badge slug strings
        """
        achievement_slugs = [
            "pull-shark", "starstruck", "pair-extraordinaire",
            "galaxy-brain", "yolo", "quickdraw",
            "arctic-code-vault-contributor", "public-sponsor",
            "heart-on-your-sleeve", "open-sourcerer"
        ]

        unlocked = []

        def check_badge(slug: str) -> Optional[str]:
            try:
                url = f"https://github.com/{username}?tab=achievements&achievement={slug}"
                # Never attach GITHUB_TOKEN to github.com web HTML endpoints
                res = requests.head(url, timeout=5, allow_redirects=True)
                if res.status_code == 200:
                    return slug
            except Exception:
                pass
            return None

        with ThreadPoolExecutor(max_workers=10) as executor:
            results = executor.map(check_badge, achievement_slugs)
            for r in results:
                if r is not None:
                    unlocked.append(r)

        return unlocked

    def get_profile_readme(self, username: str) -> str:
        """
        Fetches the profile README.md text for a user.
        @param username - The GitHub username
        @returns Plain text content of the user's profile README, or empty string if not found
        """
        try:
            repo = self.g.get_repo(f"{username}/{username}")
            content = repo.get_contents("README.md")
            return content.decoded_content.decode('utf-8', errors='ignore')
        except Exception:
            return ""

    def get_readme_contact_info(self, username: str, readme_text: Optional[str] = None) -> dict:
        """
        Extract contact info and social links from profile README.
        @param username - The GitHub username
        @param readme_text - Pre-fetched profile README text (optional)
        @returns Dictionary of extracted social and contact links
        """
        contact = {}
        try:
            if readme_text is None:
                readme_text = self.get_profile_readme(username)
            if not readme_text:
                return contact

            # Only match explicit international phone formats (with '+' prefix) to avoid
            # scraping arbitrary 10-digit IDs/counters inside badge URLs.
            phone_patterns = [
                r'\+\d{1,3}[\s\-]\(?\d{3}\)?[\s\-]\d{3}[\s\-]\d{4}',
                r'\+\d{1,3}[\s\-]?\d{5,10}[\s\-]?\d{0,5}',
            ]
            for pattern in phone_patterns:
                matches = re.findall(pattern, readme_text)
                for match in matches:
                    digits = re.sub(r'\D', '', match)
                    if 10 <= len(digits) <= 13:
                        contact['phone'] = match.strip()
                        break
                if contact.get('phone'):
                    break

            email_pattern = r'[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}'
            emails = re.findall(email_pattern, readme_text)
            if emails:
                contact['readme_email'] = emails[0]

            url_pattern = r'https?://(?:www\.)?[^\s\)\]\"\'<>,;]+'
            all_urls = re.findall(url_pattern, readme_text)

            markdown_link_pattern = r'\[(?:[^\]]*)\]\((https?://[^\)]+)\)'
            markdown_urls = re.findall(markdown_link_pattern, readme_text)
            all_urls = list(set(all_urls + markdown_urls))

            social_url_map = {
                'linkedin.com/in/': 'linkedin',
                'linkedin.com/pub/': 'linkedin',
                'twitter.com/': 'twitter',
                'x.com/': 'twitter',
                'leetcode.com': 'leetcode',
                'kaggle.com': 'kaggle',
                'codeforces.com/profile/': 'codeforces',
                'codechef.com/users/': 'codechef',
                'hackerrank.com': 'hackerrank',
                'stackoverflow.com/users/': 'stackoverflow',
                'dev.to/': 'devto',
                'medium.com/': 'medium',
                'hashnode.dev': 'hashnode',
                'youtube.com/': 'youtube',
                'instagram.com/': 'instagram',
                'discord.gg/': 'discord',
                'discord.com/': 'discord',
                'telegram.me/': 'telegram',
                't.me/': 'telegram',
                'portfolio': 'portfolio',
            }

            for url in all_urls:
                url_clean = url.rstrip('.,)')
                url_lower = url_clean.lower()

                if 'github.com' in url_lower:
                    continue

                for pattern, platform in social_url_map.items():
                    if pattern in url_lower:
                        if platform not in contact:
                            contact[platform] = url_clean
                        break

        except Exception:
            pass

        return contact

    def get_social_links(self, user) -> Dict[str, str]:
        """Extract all available social/contact links from GitHub profile."""
        links = {}

        if user.blog:
            url = user.blog if user.blog.startswith('http') else f'https://{user.blog}'
            links['website'] = url

        if user.twitter_username:
            links['twitter'] = f'https://twitter.com/{user.twitter_username}'

        if user.email:
            links['email'] = f'mailto:{user.email}'

        try:
            social_accounts = user.get_social_accounts()
            for account in social_accounts:
                provider = account.provider.lower()
                links[provider] = account.url
        except Exception:
            pass

        links['github'] = user.html_url
        return links

    def get_readme_skills(self, username: str, readme_text: Optional[str] = None) -> list:
        """
        Fetch username/username README and extract technology mentions.
        @param username - The GitHub username
        @param readme_text - Pre-fetched profile README text (optional)
        @returns List of detected technology skill names
        """
        try:
            if readme_text is None:
                readme_text = self.get_profile_readme(username)
            if not readme_text:
                return []
            readme_text = readme_text.lower()

            # Unambiguous tech terms (avoid bare 'go'/'r' which collide with English prose)
            tech_map = {
                "python": "Python",
                "java": "Java",
                "javascript": "JavaScript",
                "typescript": "TypeScript",
                "c++": "C++",
                "c#": "C#",
                "golang": "Go",
                "rust": "Rust",
                "ruby": "Ruby",
                "php": "PHP",
                "swift": "Swift",
                "kotlin": "Kotlin",
                "dart": "Dart",
                "scala": "Scala",
                "rstudio": "R",
                "matlab": "MATLAB",
                "bash": "Bash",
                "bash script": "Bash",
                "shell": "Shell",
                "powershell": "PowerShell",
                "sql": "SQL",
                "lua": "Lua",
                "perl": "Perl",
                "haskell": "Haskell",
                "elixir": "Elixir",
                "groovy": "Groovy",
                "react": "React",
                "vue": "Vue",
                "angular": "Angular",
                "svelte": "Svelte",
                "next.js": "Next.js",
                "nextjs": "Next.js",
                "nuxt": "Nuxt.js",
                "tailwind": "Tailwind",
                "bootstrap": "Bootstrap",
                "vite": "Vite",
                "webpack": "Webpack",
                "html": "HTML",
                "css": "CSS",
                "sass": "SCSS",
                "scss": "SCSS",
                "electron": "Electron",
                "node.js": "Node.js",
                "nodejs": "Node.js",
                "express": "Express",
                "django": "Django",
                "flask": "Flask",
                "fastapi": "FastAPI",
                "spring boot": "Spring",
                "spring": "Spring",
                "laravel": "Laravel",
                "rails": "Rails",
                "graphql": "GraphQL",
                "rest api": "REST API",
                "pytorch": "PyTorch",
                "tensorflow": "TensorFlow",
                "scikit-learn": "Scikit-learn",
                "sklearn": "Scikit-learn",
                "scikit learn": "Scikit-learn",
                "opencv": "OpenCV",
                "numpy": "NumPy",
                "pandas": "Pandas",
                "matplotlib": "Matplotlib",
                "plotly": "Plotly",
                "seaborn": "Seaborn",
                "keras": "Keras",
                "hugging face": "HuggingFace",
                "langchain": "LangChain",
                "power bi": "Power BI",
                "tableau": "Tableau",
                "docker": "Docker",
                "kubernetes": "Kubernetes",
                "aws": "AWS",
                "amazon web services": "AWS",
                "google cloud": "GCP",
                "gcp": "GCP",
                "azure": "Azure",
                "github actions": "GitHub Actions",
                "jenkins": "Jenkins",
                "ansible": "Ansible",
                "terraform": "Terraform",
                "linux": "Linux",
                "ubuntu": "Ubuntu",
                "nginx": "Nginx",
                "apache": "Apache",
                "mongodb": "MongoDB",
                "postgresql": "PostgreSQL",
                "postgres": "PostgreSQL",
                "mysql": "MySQL",
                "redis": "Redis",
                "firebase": "Firebase",
                "sqlite": "SQLite",
                "cassandra": "Cassandra",
                "elasticsearch": "Elasticsearch",
                "postman": "Postman",
                "figma": "Figma",
                "unity": "Unity",
                "godot": "Godot",
                "solidity": "Solidity",
            }

            found = []
            seen_display = set()

            for search_term, display_name in tech_map.items():
                if display_name in seen_display:
                    continue

                escaped_term = re.escape(search_term.strip())
                pattern = rf"(?<![a-zA-Z0-9_]){escaped_term}(?![a-zA-Z0-9_])"

                if re.search(pattern, readme_text):
                    found.append(display_name)
                    seen_display.add(display_name)

            return found

        except Exception as e:
            print(f"[readme_skills] Error: {e}")
            return []
