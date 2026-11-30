import os
import json
import logging
from typing import Dict, List, Any
from groq import Groq, BadRequestError, NotFoundError
from dotenv import load_dotenv

# Load local .env only outside Vercel — never ship secrets via uploaded .env files
if os.getenv("VERCEL") != "1":
    load_dotenv()


class LLMService:
    """
    Service to interact with the Groq API for analyzing GitHub profiles.
    Used for its high speed and reliable JSON output capabilities.
    """

    def __init__(self):
        # Strip whitespace — Vercel/CLI env injection can leave trailing \r\n.
        raw = os.getenv("GROQ_API_KEY")
        self.api_key = raw.strip() if raw else None
        if not self.api_key:
            logging.warning("Warning: GROQ_API_KEY not found in environment variables.")

        self.client = Groq(api_key=self.api_key)

    def _parse_json_response(self, response_text: str) -> Any:
        """
        Strips any residual markdown fencing and parses JSON.
        @param response_text - Raw text from the Groq API
        @returns Parsed Python object (dict or list)
        """
        text = (response_text or "").strip()
        text = text.replace("```json", "").replace("```", "").strip()
        return json.loads(text)

    def _resolve_candidate_models(self) -> List[str]:
        """
        Returns ordered Groq model IDs to try, preferring GROQ_MODEL if set.
        Falls back to other active Groq models when a key lacks access to the default model.
        """
        preferred = (os.getenv("GROQ_MODEL") or "").strip()
        defaults = [
            "llama-3.3-70b-versatile",
            "qwen/qwen3.8-27b",
            "llama-3.1-8b-instant",
        ]
        if preferred:
            return [preferred] + [m for m in defaults if m != preferred]
        return defaults

    def _discover_available_model(self, excluded: set) -> str | None:
        """Queries Groq /models endpoint to find any accessible text-generation model."""
        try:
            models = self.client.models.list()
            for m in getattr(models, "data", []) or []:
                mid = getattr(m, "id", "") or ""
                lower = mid.lower()
                if not mid or mid in excluded:
                    continue
                if any(skip in lower for skip in ("whisper", "guard", "tts", "safeguard", "orpheus")):
                    continue
                return mid
        except Exception:
            pass
        return None

    def _call_groq_with_retry(self, system_prompt: str, user_prompt: str) -> Any:
        """
        Helper method to call Groq and parse the JSON response.
        Retries once on JSONDecodeError or BadRequestError, and falls back across
        accessible Groq models if the configured model returns 404 NotFoundError.
        @param system_prompt - Instructions for the model's behavior
        @param user_prompt - The specific data to analyze
        @returns Parsed Python object (dict or list)
        """
        candidates = list(self._resolve_candidate_models())
        tried = set()
        response_text = ""

        idx = 0
        while idx < len(candidates):
            model_name = candidates[idx]
            idx += 1
            tried.add(model_name)

            for attempt in range(2):
                try:
                    response = self.client.chat.completions.create(
                        model=model_name,
                        messages=[
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt}
                        ],
                        response_format={"type": "json_object"},
                        max_tokens=4096
                    )

                    response_text = response.choices[0].message.content or ""
                    print(f"  [groq:{model_name}] Raw response (first 200 chars): {response_text[:200]}")
                    return self._parse_json_response(response_text)

                except NotFoundError as e:
                    logging.warning(f"Groq model '{model_name}' unavailable (404): {e}")
                    if idx == len(candidates):
                        discovered = self._discover_available_model(tried)
                        if discovered:
                            candidates.append(discovered)
                    break
                except (json.JSONDecodeError, BadRequestError) as e:
                    logging.warning(f"Groq JSON generation/parsing failed on attempt {attempt + 1}: {e}")
                    if attempt == 1:
                        raise Exception(f"Failed to parse JSON from Groq after retry: {str(e)[:200]}")
                except Exception as e:
                    raise Exception(f"Groq API error: {str(e)}")

        raise Exception(f"No accessible Groq model found (tried: {', '.join(candidates)})")

    def analyze_all(self, profile_data: Dict[str, Any], repos: List[Dict[str, Any]], repos_with_readmes: List[Dict[str, Any]], roast: bool = False) -> Dict[str, Any]:
        """
        Combines stack analysis, role fit, and resume bullet generation into ONE API call.
        This reduces 3 API round trips to 1, significantly cutting down latency.

        @param profile_data - The user profile details from GitHub
        @param repos - A list of the user's top repositories
        @param repos_with_readmes - A list of repos that include a 'readme' field
        @param roast - When True, generates a comedy roast instead of a professional summary
        @returns A dictionary containing 'overall_score', 'stack', 'role_fit', and 'resume_bullets'
        """
        print(f"Starting unified analyze_all call (roast={roast})...")

        system_prompt = "You are a senior technical recruiter and resume expert. Return ONLY valid JSON."

        # Use `or` fallback so keys present with value None don't become literal "None" in prompts
        name = profile_data.get('name') or 'Developer'
        bio = profile_data.get('bio') or 'No bio provided'
        public_repos = profile_data.get('public_repos') or 0

        repos = repos or []
        repos_summary = []
        for r in repos:
            desc = r.get('description') or 'No description'
            lang = r.get('language') or 'Unknown'
            repos_summary.append(f"- {r.get('name')}: {desc} (Language: {lang})")
        repos_str = "\n".join(repos_summary)

        repos_with_readmes = repos_with_readmes or []
        projects_data = []
        for r in repos_with_readmes:
            projects_data.append({
                "name": r.get('name') or 'Unknown',
                "description": r.get('description') or 'No description',
                "language": r.get('language') or 'Unknown',
                "stars": r.get('stargazers_count', 0),
                "readme_excerpt": (r.get('readme', '')[:500] if r.get('readme') else 'No README provided'),
                "repo_url": r.get('html_url', '')
            })
        projects_str = json.dumps(projects_data, indent=2)

        # Roast mode overrides the summary and strengths instructions
        if roast:
            summary_instruction = """- profile_summary: Write a brutally honest, funny, sarcastic roast of this developer's GitHub profile.
     Reference their actual repos and embarrassing patterns like: too many unfinished projects,
     only tutorial repos, no README files, last commit was 6 months ago, etc.
     Be like a comedy roast — mean but funny. Keep it to 3 sentences. Must reference specific repo names."""
            strengths_instruction = """- strengths: array of exactly 3 funny roast observations about their code habits.
     These should be sarcastic one-liners referencing specific repos or patterns.
     Example: 'Has 12 repos named "test-project" — commitment to naming things is truly inspiring'"""
        else:
            summary_instruction = """- profile_summary: Write a 2-sentence profile summary that is specific to THIS developer only.
     Mention at least 2 actual project names from their repos.
     Include one specific technical achievement with numbers if possible.
     Do NOT use generic phrases like 'demonstrates expertise', 'a range of',
     'strong background', 'passionate developer', or 'various technologies'.
     The summary should be so specific that it could not apply to any other developer."""
            strengths_instruction = """- strengths: array of exactly 4 specific, evidence-based strengths.
     Each strength MUST:
     - Reference a specific project or repo by name
     - Mention the exact technology used
     - Include a measurable outcome or complexity indicator
     Example: 'Built bone fracture CNN classifier using PyTorch achieving 90%+ accuracy'
     NOT: 'Strong in Machine Learning' (too vague, rejected)"""

        user_prompt = f"""Perform a comprehensive analysis of this GitHub developer profile and return ONE JSON object with exactly these four keys: 'overall_score', 'stack', 'role_fit', 'resume_bullets'.

1. OVERALL SCORE ('overall_score' key):
   - Integer between 0 and 100 representing the overall quality of the profile based on:
     - Code quality signals (README presence, descriptions, topics) — 25pts
     - Activity (recent commits, contribution frequency) — 25pts
     - Project diversity and complexity — 25pts
     - Community signals (stars earned, forks, contributions to others) — 25pts

2. STACK ANALYSIS ('stack' key):
   - developer_type: one of these exact values based on their repos:
     ML Researcher, Data Engineer, Full Stack Builder, Frontend Craftsman, Backend Architect, DevOps Engineer, Open Source Contributor, Student Hacker, Polyglot Developer, AI Engineer, Systems Programmer
   - profile_tag: a creative 2-4 word personality label for this developer.
     Examples: "The Silent Builder", "Data Whisperer", "Bug Slayer", "Stack Agnostic", "The Notebook Ninja". Make it specific to their repos, not generic.
   - primary_stack: array of top 5 technologies used (languages + frameworks).
     IMPORTANT: Detect the actual programming languages, frameworks and libraries the developer uses — NOT file formats or tools.
     For example: if repos contain .ipynb files, the language is Python not Jupyter Notebook.
     If repos use requirements.txt with torch, include PyTorch.
     Read the README files and repo descriptions to find actual frameworks used.
     Never include: Jupyter Notebook, Google Colab, VS Code, Git as stack items.
     Always prefer: Python, PyTorch, TensorFlow, FastAPI, React, Node.js etc.
   - domains: array of engineering domains detected
   {summary_instruction}
   {strengths_instruction}

3. ROLE FIT ('role_fit' key):
   - Score this developer for EVERY possible tech career role that exists.
   - Include ALL of these categories and their sub-roles:
     AI/ML: ml_engineer, data_scientist, data_analyst, nlp_engineer, computer_vision_engineer, ai_researcher, mlops_engineer, prompt_engineer, ai_product_manager
     Web: frontend_developer, backend_developer, full_stack_developer, web3_developer, wordpress_developer, jamstack_developer
     Mobile: ios_developer, android_developer, react_native_developer, flutter_developer, cross_platform_developer
     DevOps/Cloud: devops_engineer, cloud_engineer, site_reliability_engineer, platform_engineer, kubernetes_engineer, aws_specialist, azure_specialist, gcp_specialist, infrastructure_engineer
     Data: data_engineer, database_administrator, business_intelligence_engineer, big_data_engineer, etl_developer, analytics_engineer
     Security: security_engineer, penetration_tester, security_analyst, devsecops_engineer, cryptography_engineer
     Systems: embedded_developer, firmware_engineer, systems_programmer, os_developer, hardware_engineer, iot_developer
     Specialized: game_developer, ar_vr_developer, blockchain_developer, smart_contract_developer, robotics_engineer, quantum_computing_engineer, compiler_engineer, graphics_engineer
     Research: research_engineer, research_scientist, phd_researcher, academic_researcher
     Product/Design: technical_product_manager, developer_advocate, solutions_architect, technical_writer, ui_ux_engineer

   - Give realistic scores that reflect actual evidence.
     Scores must NOT all end in 0 or 5 — use specific numbers like 73, 67, 84.
     Base scores strictly on actual repo evidence:
     - Every ML project adds evidence for ml_engineer, data_scientist
     - Every deployed project adds evidence for devops, cloud roles
     - Test files in repos add evidence for quality-focused roles
     - No evidence for a role = score below 25, do not include it
     Be strict. A developer cannot be 80% ML Engineer AND 70% Data Scientist
     AND 50% Data Engineer simultaneously unless they have strong evidence for all.
   - Return object with:
     - scores: object with ALL keys above and their integer scores
     - top_role: key of highest score
     - top_role_label: human readable name
     - top_3_roles: array of top 3 {{'role': key, 'label': name, 'score': score}}
     - reasoning: Write EXACTLY 2 sentences maximum (max 180 characters total). Be direct and specific. No italic formatting. Reference top role and top project only. Short and punchy.

4. RESUME BULLETS ('resume_bullets' key):
   - Generate 2-3 bullets for each project in the provided projects data.
   - Start with action verbs, mention stack, include a metric (infer if needed).
   - Return as array of objects with: project_name, repo_url, bullets (array of strings).

Developer Profile: {name}, {bio}, {public_repos} repos.
Repositories:
{repos_str}

Projects for Resume:
{projects_str}"""

        result = self._call_groq_with_retry(system_prompt, user_prompt)

        if result and isinstance(result, dict):
            if isinstance(result.get("stack"), dict):
                result["stack"]["primary_stack"] = result["stack"].get("primary_stack") or []
                result["stack"]["domains"] = result["stack"].get("domains") or []
                result["stack"]["strengths"] = result["stack"].get("strengths") or []
                if roast:
                    result["stack"]["roast_lines"] = result["stack"].get("roast_lines") or result["stack"]["strengths"]
            if "resume_bullets" in result:
                result["resume_bullets"] = result.get("resume_bullets") or []

        print("analyze_all done")
        return result
