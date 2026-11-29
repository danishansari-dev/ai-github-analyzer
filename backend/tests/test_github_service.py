from types import SimpleNamespace
from fastapi.testclient import TestClient

from main import app
from services.github_service import GitHubService


def test_analyze_rejects_invalid_github_username():
    """Ensure /api/analyze rejects malformed GitHub usernames with 400/422."""
    client = TestClient(app)
    res = client.get("/api/analyze/invalid user!")
    assert res.status_code in (400, 422)


def test_readme_skills_ignores_english_go_and_r():
    """Ensure ordinary English words 'go' and 'r' do not falsely detect Go/R."""
    svc = GitHubService.__new__(GitHubService)
    readme = "Let's go build cool R&D projects! Press Ctrl+R to refresh."
    skills = svc.get_readme_skills("octocat", readme)
    assert "Go" not in skills
    assert "R" not in skills


def test_readme_contact_ignores_random_10_digit_ids():
    """Ensure random 10-digit numbers (like badge IDs) are not scraped as phone numbers."""
    svc = GitHubService.__new__(GitHubService)
    readme = "![Visitors](https://visitor-badge.laobi.icu/badge?page_id=9876543210)"
    contact = svc.get_readme_contact_info("octocat", readme)
    assert "phone" not in contact


def test_get_user_badges_does_not_send_auth_header_to_github_web(monkeypatch):
    """Ensure GITHUB_TOKEN is never sent to github.com HTML endpoints."""
    svc = GitHubService.__new__(GitHubService)
    svc.token = "ghp_secret_token_value"
    seen_headers = []

    def _fake_head(url, headers=None, timeout=5, allow_redirects=True):
        seen_headers.append(headers or {})
        return SimpleNamespace(status_code=404)

    monkeypatch.setattr("services.github_service.requests.head", _fake_head)
    svc.get_user_badges("octocat")
    assert seen_headers
    assert all("Authorization" not in h for h in seen_headers)


def test_get_repo_readme_handles_non_utf8_bytes():
    """Ensure non-UTF-8 README bytes are decoded with errors='ignore' instead of returning empty."""
    svc = GitHubService.__new__(GitHubService)
    fake_readme = SimpleNamespace(decoded_content=b"Hello \xff\xfe World")
    fake_repo = SimpleNamespace(get_readme=lambda: fake_readme)
    svc.g = SimpleNamespace(get_repo=lambda full_name: fake_repo)
    content = svc.get_repo_readme("octocat", "demo")
    assert "Hello" in content and "World" in content
