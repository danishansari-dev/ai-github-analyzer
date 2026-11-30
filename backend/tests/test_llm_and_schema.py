import json
from types import SimpleNamespace
from groq import BadRequestError, NotFoundError
import httpx
from fastapi.testclient import TestClient

from main import app
from routers import analyze as analyze_router
from services.llm_service import LLMService


def test_call_groq_falls_back_on_model_not_found():
    """Ensure _call_groq_with_retry falls back to another Groq model on 404 NotFoundError."""
    svc = LLMService.__new__(LLMService)
    seen_models = []

    class _FakeCompletions:
        def create(self, **kwargs):
            seen_models.append(kwargs["model"])
            if kwargs["model"] == "llama-3.3-70b-versatile":
                req = httpx.Request("POST", "https://api.groq.com/openai/v1/chat/completions")
                resp = httpx.Response(404, request=req)
                raise NotFoundError("model not found", response=resp, body=None)
            return SimpleNamespace(
                choices=[SimpleNamespace(message=SimpleNamespace(content='{"ok": true}'))]
            )

    svc.client = SimpleNamespace(chat=SimpleNamespace(completions=_FakeCompletions()))
    result = svc._call_groq_with_retry("sys", "usr")
    assert result == {"ok": True}
    assert len(seen_models) == 2
    assert seen_models[0] == "llama-3.3-70b-versatile"


def test_call_groq_retries_on_bad_request_json_validate_failed():
    """Ensure _call_groq_with_retry retries once when Groq raises BadRequestError."""
    svc = LLMService.__new__(LLMService)
    attempts = {"count": 0}

    class _FakeCompletions:
        def create(self, **kwargs):
            attempts["count"] += 1
            assert kwargs.get("max_tokens", 0) >= 4096
            if attempts["count"] == 1:
                req = httpx.Request("POST", "https://api.groq.com/openai/v1/chat/completions")
                resp = httpx.Response(400, request=req)
                raise BadRequestError("json_validate_failed", response=resp, body=None)
            return SimpleNamespace(
                choices=[SimpleNamespace(message=SimpleNamespace(content='{"ok": true}'))]
            )

    svc.client = SimpleNamespace(chat=SimpleNamespace(completions=_FakeCompletions()))
    result = svc._call_groq_with_retry("sys", "usr")
    assert result == {"ok": True}
    assert attempts["count"] == 2


def test_analyze_all_handles_none_profile_fields():
    """Ensure analyze_all does not interpolate literal 'None' for missing name/bio."""
    svc = LLMService.__new__(LLMService)
    captured = {}

    def _fake_retry(sys_p, usr_p):
        captured["user_prompt"] = usr_p
        return {
            "overall_score": 70,
            "stack": {
                "developer_type": "Backend Architect",
                "profile_tag": "API Builder",
                "primary_stack": ["Python"],
                "domains": ["Web Dev"],
                "profile_summary": "Built APIs.",
                "strengths": ["FastAPI service"],
            },
            "role_fit": {
                "scores": {"backend_developer": 75},
                "top_role": "backend_developer",
                "top_role_label": "Backend Developer",
                "top_3_roles": [],
                "reasoning": "Strong backend.",
            },
            "resume_bullets": [],
        }

    svc._call_groq_with_retry = _fake_retry
    svc.analyze_all({"name": None, "bio": None, "public_repos": 3}, [], [], roast=False)
    assert "Developer Profile: None" not in captured["user_prompt"]
    assert "None, None" not in captured["user_prompt"]


def test_analyze_endpoint_normalizes_imperfect_llm_output(monkeypatch):
    """Ensure /api/analyze handles float scores, missing repo_url, and None fields without 500."""
    class _FakeGitHub:
        g = SimpleNamespace(get_user=lambda u: SimpleNamespace(blog="", twitter_username="", email="", html_url=f"https://github.com/{u}", get_social_accounts=lambda: []))

        def get_user_profile(self, username):
            return {
                "name": None,
                "bio": None,
                "avatar_url": "https://example.com/a.png",
                "public_repos": 1,
                "followers": 2,
                "following": 3,
                "html_url": f"https://github.com/{username}",
                "github_user_id": 42,
                "_user_obj": self.g.get_user(username),
            }

        def get_user_repos(self, username, user_obj=None):
            return [{"name": "demo", "description": "desc", "language": "Python", "stargazers_count": 5, "total_commits": 10, "html_url": "https://github.com/u/demo"}]

        def get_user_badges(self, username):
            return []

        def get_profile_readme(self, username):
            return ""

        def get_top_repos_with_readme(self, username, repos):
            return repos

        def get_readme_skills(self, username, readme):
            return []

        def get_readme_contact_info(self, username, readme):
            return {}

        def get_social_links(self, user_obj):
            return {"github": user_obj.html_url}

    class _FakeLLM:
        def analyze_all(self, profile, repos, repos_with_readmes, roast=False):
            return {
                "overall_score": 81.6,
                "stack": {
                    "developer_type": "Full Stack Builder",
                    "profile_tag": "Builder",
                    "primary_stack": None,
                    "domains": None,
                    "profile_summary": None,
                    "strengths": None,
                },
                "role_fit": {
                    "backend_developer": 78.4,
                    "top_role": "backend_developer",
                    "top_role_label": "Backend Developer",
                    "reasoning": None,
                },
                "resume_bullets": [
                    {"project_name": "demo", "url": "https://github.com/u/demo", "bullets": ["Built demo"]}
                ],
            }

    analyze_router.cache_service.cache.clear()
    analyze_router.cache_service.redis = None
    monkeypatch.setattr(analyze_router, "_get_services", lambda: (_FakeGitHub(), _FakeLLM()))

    client = TestClient(app)
    res = client.get("/api/analyze/octocat")
    assert res.status_code == 200
    data = res.json()
    assert data["overall_score"] == 82 or data["overall_score"] == 81
    assert data["role_fit"]["scores"]["backend_developer"] in (78, 79)
    assert data["resume_bullets"][0]["repo_url"] == "https://github.com/u/demo"
