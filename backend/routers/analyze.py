from fastapi import APIRouter, HTTPException, Response, Query
from typing import Dict, Any, List
import asyncio
import os
import re
import traceback
from datetime import datetime, timezone

from services.github_service import GitHubService
from services.llm_service import LLMService
from services.cache_service import CacheService
from models.schemas import FullAnalysisResponse

router = APIRouter()

# Lazy service initialization — avoids crashing the server at import time
github_service = None
llm_service = None
cache_service = CacheService()

# GitHub username rules: 1-39 alphanumeric/hyphen chars, cannot start/end with hyphen
_GITHUB_USERNAME_RE = re.compile(r"^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$")


def _get_services():
    """Initialize services on first request, not at import time."""
    global github_service, llm_service
    if github_service is None:
        github_service = GitHubService()
    if llm_service is None:
        llm_service = LLMService()
    return github_service, llm_service


def _to_clamped_int(value: Any, default: int = 0) -> int:
    """Safely coerce numeric/string scores into a 0..100 integer."""
    try:
        num = int(round(float(value)))
        return max(0, min(100, num))
    except (TypeError, ValueError):
        return default


def _normalize_llm_result(llm_result: Any) -> Dict[str, Any]:
    """
    Defensively normalize LLM output so missing/None/float fields
    never trigger Pydantic 500 ValidationErrors.
    """
    raw = llm_result if isinstance(llm_result, dict) else {}

    stack_raw = raw.get("stack") if isinstance(raw.get("stack"), dict) else {}
    stack = {
        "developer_type": stack_raw.get("developer_type"),
        "profile_tag": stack_raw.get("profile_tag"),
        "primary_stack": [s for s in (stack_raw.get("primary_stack") or []) if isinstance(s, str)],
        "domains": [d for d in (stack_raw.get("domains") or []) if isinstance(d, str)],
        "profile_summary": stack_raw.get("profile_summary") or "",
        "strengths": [s for s in (stack_raw.get("strengths") or []) if isinstance(s, str)],
        "roast_lines": [s for s in (stack_raw.get("roast_lines") or []) if isinstance(s, str)],
    }

    role_fit_raw = raw.get("role_fit") if isinstance(raw.get("role_fit"), dict) else {}
    _meta_keys = {"top_role", "top_role_label", "reasoning", "top_3_roles", "summary"}
    if "scores" in role_fit_raw and isinstance(role_fit_raw["scores"], dict):
        raw_scores = role_fit_raw["scores"]
    else:
        raw_scores = {
            k: v for k, v in role_fit_raw.items()
            if k not in _meta_keys and isinstance(v, (int, float))
        }

    normalized_scores = {
        str(k): _to_clamped_int(v)
        for k, v in raw_scores.items()
        if isinstance(v, (int, float, str))
    }

    role_fit = {
        "scores": normalized_scores,
        "top_role": role_fit_raw.get("top_role") or "",
        "top_role_label": role_fit_raw.get("top_role_label") or "",
        "top_3_roles": role_fit_raw.get("top_3_roles") if isinstance(role_fit_raw.get("top_3_roles"), list) else [],
        "reasoning": role_fit_raw.get("reasoning") or "",
    }

    bullets_raw = raw.get("resume_bullets") if isinstance(raw.get("resume_bullets"), list) else []
    resume_bullets = []
    for item in bullets_raw:
        if not isinstance(item, dict):
            continue
        resume_bullets.append({
            "project_name": str(item.get("project_name") or "Project"),
            "repo_url": str(item.get("repo_url") or item.get("url") or ""),
            "bullets": [str(b) for b in (item.get("bullets") or []) if b],
        })

    return {
        "overall_score": _to_clamped_int(raw.get("overall_score"), 0),
        "stack": stack,
        "role_fit": role_fit,
        "resume_bullets": resume_bullets,
    }


@router.get("/health")
async def health_check():
    """
    Simple health check endpoint to ping the server.
    @returns JSON status indicating 'ok'
    """
    return {"status": "ok"}


@router.get("/debug/github")
async def debug_github():
    """Diagnostic endpoint: disabled in production unless ENABLE_DEBUG_ENDPOINTS=true."""
    if os.getenv("ENABLE_DEBUG_ENDPOINTS", "").lower() != "true":
        raise HTTPException(status_code=404, detail="Not found")
    import requests as req

    token = os.getenv("GITHUB_TOKEN")
    token_state = "missing" if not token else f"set(len={len(token.strip())})"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "ai-github-analyzer"}
    if token and token.strip():
        headers["Authorization"] = f"Bearer {token.strip()}"
    try:
        r = req.get("https://api.github.com/users/octocat", headers=headers, timeout=10)
        return {
            "token": token_state,
            "status_code": r.status_code,
            "login": (r.json() or {}).get("login") if r.ok else None,
            "message": None if r.ok else r.text[:200],
            "rate_remaining": r.headers.get("X-RateLimit-Remaining"),
        }
    except Exception as e:
        return {"token": token_state, "error": f"{type(e).__name__}: {e}"}


@router.get("/debug/groq")
async def debug_groq():
    """Diagnostic endpoint: disabled in production unless ENABLE_DEBUG_ENDPOINTS=true."""
    if os.getenv("ENABLE_DEBUG_ENDPOINTS", "").lower() != "true":
        raise HTTPException(status_code=404, detail="Not found")
    from groq import Groq

    raw = os.getenv("GROQ_API_KEY")
    key = raw.strip() if raw else None
    if not key:
        return {"groq": "missing"}
    try:
        client = Groq(api_key=key)
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": "Reply with exactly: ok"}],
            max_tokens=5,
        )
        text = completion.choices[0].message.content if completion.choices else ""
        return {"groq": "ok", "reply": (text or "")[:40]}
    except Exception as e:
        safe = re.sub(r"(gsk_|ghp_)[A-Za-z0-9_]+", "[REDACTED]", str(e))
        return {"groq": "error", "error": f"{type(e).__name__}: {safe[:240]}"}


@router.get("/stats")
async def get_stats():
    """
    Returns the total number of profiles analyzed and total visitors.
    @returns JSON object with total_analyzed and total_visitors counts
    """
    return {
        "total_analyzed": cache_service.get_count(),
        "total_visitors": cache_service.get_visitor_count()
    }


@router.post("/track-visit")
async def track_visit():
    """
    Increments the visitor counter.
    """
    cache_service.increment_visitor()
    return {"status": "ok"}


@router.get("/analyze/{username}", response_model=FullAnalysisResponse)
async def analyze_user(username: str, response: Response, mode: str = Query("normal", description="Analysis mode: 'normal' or 'roast'")):
    """
    Analyzes a GitHub user's profile, fetching their repos and returning a comprehensive LLM-powered summary.
    @param username - GitHub handle to analyze
    @param response - FastAPI Response object to mutate headers
    @param mode - 'normal' for professional analysis, 'roast' for comedy roast mode
    @returns FullAnalysisResponse containing LLM analysis
    """
    clean_username = username.strip()
    if not _GITHUB_USERNAME_RE.match(clean_username):
        raise HTTPException(status_code=400, detail="Invalid GitHub username format.")

    is_roast = mode == "roast"
    normalized_key = clean_username.lower()
    cache_key = f"{normalized_key}:roast" if is_roast else normalized_key

    cached_result = cache_service.get(cache_key)
    if cached_result:
        response.headers["X-Cache"] = "HIT"
        return cached_result

    try:
        github_svc, llm_svc = _get_services()
        print(f"[analyze] Starting analysis for '{clean_username}' (mode={mode})...")

        try:
            profile = await asyncio.to_thread(github_svc.get_user_profile, clean_username)
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))

        github_user_obj = profile.pop("_user_obj", None)
        print(f"[analyze] Profile fetched for '{clean_username}'")

        repos, badges, profile_readme = await asyncio.gather(
            asyncio.to_thread(github_svc.get_user_repos, clean_username, github_user_obj),
            asyncio.to_thread(github_svc.get_user_badges, clean_username),
            asyncio.to_thread(github_svc.get_profile_readme, clean_username)
        )

        repos_with_readmes = await asyncio.to_thread(github_svc.get_top_repos_with_readme, clean_username, repos)
        readme_skills = github_svc.get_readme_skills(clean_username, profile_readme)
        readme_contact = github_svc.get_readme_contact_info(clean_username, profile_readme)
        social_links = await asyncio.to_thread(github_svc.get_social_links, github_user_obj)

        if readme_contact.get('phone'):
            digits_only = re.sub(r'\D', '', readme_contact['phone'])
            if digits_only:
                social_links['phone'] = f"https://wa.me/{digits_only}"
                social_links['phone_display'] = readme_contact['phone'].strip()

        if readme_contact.get('readme_email') and not social_links.get('email'):
            social_links['email'] = f"mailto:{readme_contact['readme_email']}"

        readme_social_keys = [
            'linkedin', 'twitter', 'leetcode', 'kaggle',
            'codeforces', 'codechef', 'hackerrank', 'stackoverflow',
            'devto', 'medium', 'hashnode', 'youtube', 'instagram',
            'discord', 'telegram', 'portfolio'
        ]
        for key in readme_social_keys:
            if readme_contact.get(key) and not social_links.get(key):
                social_links[key] = readme_contact[key]

        llm_result_raw = await asyncio.to_thread(
            llm_svc.analyze_all,
            profile,
            repos,
            repos_with_readmes,
            is_roast
        )
        llm_result = _normalize_llm_result(llm_result_raw)

        top_repos: List[Dict[str, Any]] = []
        if isinstance(repos, list):
            for r in repos[:5]:
                top_repos.append({
                    "name": r.get("name", ""),
                    "description": r.get("description"),
                    "language": r.get("language"),
                    "stars": r.get("stargazers_count", 0),
                    "total_commits": r.get("total_commits", 0),
                    "html_url": r.get("html_url", ""),
                })

        if readme_skills and isinstance(readme_skills, list):
            primary_stack = llm_result["stack"]["primary_stack"]
            existing_lower = {str(s).lower() for s in primary_stack}
            for skill in readme_skills:
                if isinstance(skill, str) and skill.lower() not in existing_lower:
                    primary_stack.append(skill)
                    existing_lower.add(skill.lower())

        analysis_response = FullAnalysisResponse(
            username=clean_username,
            avatar_url=profile.get('avatar_url', ''),
            name=profile.get('name') or clean_username,
            profile_url=profile.get('html_url', ''),
            followers=profile.get('followers', 0),
            following=profile.get('following', 0),
            public_repos=profile.get('public_repos', 0),
            overall_score=llm_result['overall_score'],
            stack=llm_result['stack'],
            role_fit=llm_result['role_fit'],
            resume_bullets=llm_result['resume_bullets'],
            top_repos=top_repos,
            badges=badges,
            social_links=social_links,
            analyzed_at=datetime.now(timezone.utc),
            github_user_id=profile.get('github_user_id')
        )

        cache_service.set(cache_key, analysis_response)
        cache_service.increment_count()

        print(f"[analyze] Analysis complete for '{clean_username}', returning response")
        return analysis_response

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        error_msg = str(e).lower()
        if "rate limit" in error_msg:
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again later.")
        if "invalid_api_key" in error_msg or "invalid api key" in error_msg or ("groq" in error_msg and "401" in error_msg):
            raise HTTPException(status_code=502, detail="AI service authentication failed. Please check GROQ_API_KEY.")
        if "bad credentials" in error_msg or ("github" in error_msg and "401" in error_msg):
            raise HTTPException(status_code=502, detail="GitHub authentication failed. Please check GITHUB_TOKEN.")

        safe = re.sub(r"(ghp_|gsk_|github_pat_)[A-Za-z0-9_]+", "[REDACTED]", str(e))
        print(f"[analyze] Unexpected error for '{clean_username}': {type(e).__name__}: {safe}")
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed ({type(e).__name__}): {safe[:160]}",
        )
