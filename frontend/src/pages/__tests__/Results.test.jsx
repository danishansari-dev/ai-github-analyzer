import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Results from '../Results';

const mockPayload = {
  username: 'octocat',
  avatar_url: 'https://example.com/avatar.png',
  name: 'The Octocat',
  profile_url: 'https://github.com/octocat',
  followers: 10,
  following: 2,
  public_repos: 5,
  overall_score: 84,
  stack: {
    developer_type: 'Full Stack Builder',
    profile_tag: 'Code Explorer',
    primary_stack: ['Python', 'React', null],
    domains: ['Web Dev'],
    profile_summary: 'Built octocat demo.',
    strengths: ['Built demo with Python'],
  },
  role_fit: {
    scores: { full_stack_developer: 88, ml_engineer: 45 },
    top_role: 'full_stack_developer',
    top_role_label: 'Full Stack Developer',
    top_3_roles: [],
    reasoning: 'Strong full stack work. Built demo.',
  },
  resume_bullets: [
    { project_name: 'demo', repo_url: 'https://github.com/octocat/demo', bullets: ['Built demo'] },
  ],
  top_repos: [
    { name: 'demo', description: 'Demo repo', language: 'Python', stars: 5, total_commits: 10, html_url: 'https://github.com/octocat/demo' },
  ],
  badges: [],
  social_links: {},
  github_user_id: 583231,
};

describe('Results page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('has_starred', 'true');
  });

  it('renders RoleScoreCard, top navigation controls, and handles non-string stack items', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(mockPayload) })
    );

    render(
      <MemoryRouter initialEntries={['/results/octocat']}>
        <Routes>
          <Route path="/results/:username" element={<Results />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/TOP CAREER MATCHES/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /analyze another|back/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /share/i })).toBeInTheDocument();
  });

  it('aborts in-flight fetch on unmount', async () => {
    let capturedSignal = null;
    globalThis.fetch = vi.fn((_url, opts) => {
      capturedSignal = opts?.signal;
      return new Promise(() => {});
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/results/octocat']}>
        <Routes>
          <Route path="/results/:username" element={<Results />} />
        </Routes>
      </MemoryRouter>
    );

    expect(capturedSignal).toBeTruthy();
    expect(capturedSignal.aborted).toBe(false);
    unmount();
    expect(capturedSignal.aborted).toBe(true);
  });

  it('does not render duplicate copy toasts when Copy All is clicked', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn(() => Promise.resolve()) },
    });
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(mockPayload) })
    );

    render(
      <MemoryRouter initialEntries={['/results/octocat']}>
        <Routes>
          <Route path="/results/:username" element={<Results />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Copy All Bullets/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/Copy All Bullets/i));
    await waitFor(() => {
      const toasts = screen.getAllByText(/Copied to clipboard!/i);
      expect(toasts).toHaveLength(1);
    });
  });
});
