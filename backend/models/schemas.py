from datetime import datetime
from typing import List, Optional, Dict, Any, Union
from pydantic import BaseModel, Field

# These schemas exist to enforce a strict type contract between our backend
# and frontend, preventing malformed LLM JSON outputs from breaking the UI.


class RepoInfo(BaseModel):
    name: str
    description: Optional[str] = None
    language: Optional[str] = None
    stars: int
    url: str


class StackAnalysis(BaseModel):
    developer_type: Optional[str] = None
    profile_tag: Optional[str] = None
    primary_stack: List[str] = Field(default_factory=list)
    domains: List[str] = Field(default_factory=list)
    profile_summary: str = ""
    strengths: List[str] = Field(default_factory=list)
    roast_lines: List[str] = Field(default_factory=list)


class RoleFitAnalysis(BaseModel):
    # This stores the scores for all possible roles.
    scores: Dict[str, int] = Field(default_factory=dict)
    top_role: str = ""
    top_role_label: str = ""
    top_3_roles: List[Dict[str, Any]] = Field(default_factory=list)
    reasoning: str = ""


class ResumeBulletProject(BaseModel):
    project_name: str
    repo_url: str = ""
    bullets: List[str] = Field(default_factory=list)


class TopRepoInfo(BaseModel):
    """Top repository data for the Repo Showcase component."""
    name: str
    description: Optional[str] = None
    language: Optional[str] = None
    stars: int
    total_commits: int = 0
    html_url: str


class FullAnalysisResponse(BaseModel):
    # Aggregate payload so the frontend can populate the dashboard in a single request.
    username: str
    avatar_url: str
    name: Optional[str] = None
    profile_url: str
    followers: int = 0
    following: int = 0
    public_repos: int = 0
    overall_score: int = 0
    stack: StackAnalysis
    role_fit: RoleFitAnalysis
    resume_bullets: List[ResumeBulletProject]
    # Optional so older cached responses without this field still deserialize
    top_repos: List[TopRepoInfo] = []
    badges: List[str] = []
    social_links: Dict[str, Union[str, dict]] = Field(default_factory=dict)
    analyzed_at: datetime
    github_user_id: Optional[int] = None


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
