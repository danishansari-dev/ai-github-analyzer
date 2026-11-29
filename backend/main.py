from fastapi import FastAPI, Query
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routers import analyze
import html
import json
import os
from urllib.parse import quote

# Load local .env only outside Vercel — never ship secrets via uploaded .env files
if os.getenv("VERCEL") != "1":
    load_dotenv()

# This file exists to act as the primary ASGI entry point for our server,
# tying together our routers, middlewares, and global configurations.
app = FastAPI(
    title="AI GitHub Analyzer API",
    version="1.0.0"
)

# Setup CORS middleware to allow our frontend to communicate with the API.
# Also allow Vercel preview deployments of this project.
allowed_origins = [
    "https://ai-github-analyzer.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
allowed_origin_regex = r"https://ai-github-analyzer(-[a-z0-9-]+)?-danishs-projects-25aab0a7\.vercel\.app"

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=allowed_origin_regex,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Mount the analysis endpoints under the /api namespace
app.include_router(analyze.router, prefix="/api")


@app.get("/")
def root():
    """
    Root endpoint to confirm the API is online and point developers to the Swagger UI.
    @returns A basic status dictionary
    """
    return {
        "message": "AI GitHub Analyzer API",
        "docs": "/docs"
    }


@app.get("/og/{username}", response_class=HTMLResponse)
async def get_og_tags(username: str, mode: str = Query("normal", description="Analysis mode: 'normal' or 'roast'")):
    """
    Open Graph dynamic endpoint for social sharing.
    Generates an HTML page with meta tags that redirects to the real frontend result page.
    """
    from routers.analyze import cache_service

    is_roast = mode == "roast"
    frontend_url = os.getenv("FRONTEND_URL", "https://ai-github-analyzer.vercel.app").rstrip("/")
    encoded_username = quote(username, safe="")
    redirect_url = f"{frontend_url}/results/{encoded_username}"
    if is_roast:
        redirect_url += "?mode=roast"

    # Normalize username casing so /og matches the same cache entry as /api/analyze
    normalized_user = username.strip().lower()
    cache_key = f"{normalized_user}:roast" if is_roast else normalized_user
    data = cache_service.get(cache_key)

    name = username
    top_role_label = "Developer"
    score = None

    if data:
        if isinstance(data, dict):
            name = data.get("name") or username
            role_fit = data.get("role_fit")
        else:
            name = getattr(data, "name", username) or username
            role_fit = getattr(data, "role_fit", None)

        if role_fit:
            if isinstance(role_fit, dict):
                top_role_label = role_fit.get("top_role_label") or "Developer"
                top_role_key = role_fit.get("top_role", "")
                scores = role_fit.get("scores", {})
            else:
                top_role_label = getattr(role_fit, "top_role_label", None) or "Developer"
                top_role_key = getattr(role_fit, "top_role", "")
                scores = getattr(role_fit, "scores", {})

            if isinstance(scores, dict) and top_role_key in scores:
                score = scores.get(top_role_key)
            elif hasattr(scores, top_role_key):
                score = getattr(scores, top_role_key)

    # Escape all user/LLM-controlled strings before HTML/JS interpolation to prevent XSS
    safe_name = html.escape(str(name), quote=True)
    safe_role = html.escape(str(top_role_label), quote=True)
    safe_redirect_attr = html.escape(redirect_url, quote=True)
    safe_redirect_js = json.dumps(redirect_url).replace("</", "<\\/")
    description = (
        f"Top role: {safe_role} — {int(score)}%. Analyzed by AI GitHub Analyzer"
        if isinstance(score, (int, float))
        else f"Top role: {safe_role}. Analyzed by AI GitHub Analyzer"
    )

    html_content = f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta property="og:title" content="{safe_name}'s GitHub Analysis" />
    <meta property="og:description" content="{description}" />
    <meta property="og:image" content="https://opengraph.githubassets.com/1/{encoded_username}" />
    <meta property="og:url" content="{safe_redirect_attr}" />
    <meta name="twitter:card" content="summary_large_image">

    <!-- Redirect users to the actual frontend page -->
    <meta http-equiv="refresh" content="0; url={safe_redirect_attr}" />
</head>
<body style="background: #0a0a0f; color: white; text-align: center; font-family: sans-serif; padding-top: 50px;">
    <p>Redirecting to analysis...</p>
    <script>
        window.location.href = {safe_redirect_js};
    </script>
</body>
</html>'''

    return HTMLResponse(content=html_content)
