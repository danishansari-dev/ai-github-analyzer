from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_og_escapes_xss_in_username():
    """Ensure /og/{username} escapes HTML attribute and script injection payloads."""
    payload = 'alice" onclick="alert(1)'
    res = client.get(f"/og/{payload}")
    assert res.status_code == 200
    body = res.text
    assert 'onclick="alert(1)"' not in body
    assert 'content="alice" onclick=' not in body


def test_og_escapes_script_tag_from_cached_name():
    """Ensure cached profile names cannot break out of HTML or <script> tags."""
    from routers.analyze import cache_service

    cache_service.redis = None
    cache_service.set(
        "xsstestuser",
        {
            "name": '</script><script>alert(1)</script>',
            "role_fit": {"top_role": "ml_engineer", "top_role_label": 'ML "Engineer"', "scores": {"ml_engineer": 88}},
        },
    )
    res = client.get("/og/xsstestuser")
    assert res.status_code == 200
    assert "</script><script>alert(1)</script>" not in res.text
    assert "88%" in res.text


def test_og_uncached_does_not_claim_100_percent():
    """Ensure uncached /og/{username} does not fabricate a 100% score."""
    res = client.get("/og/uncached_user_xyz_123")
    assert res.status_code == 200
    assert "100%" not in res.text


def test_debug_endpoints_disabled_by_default(monkeypatch):
    """Ensure temporary debug endpoints return 404 unless explicitly enabled."""
    monkeypatch.delenv("ENABLE_DEBUG_ENDPOINTS", raising=False)
    assert client.get("/api/debug/github").status_code == 404
    assert client.get("/api/debug/groq").status_code == 404
