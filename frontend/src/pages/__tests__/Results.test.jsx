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
    scores: { full_stack_developer: 88, ml_engineer: 45, backend_developer: 76 },
    top_role: 'full_stack_developer',
    top_role_label: 'Full Stack Developer',
    top_3_roles: [
      { role: 'full_stack_developer', label: 'Full Stack Developer', score: 88 },
      { role: 'backend_developer', label: 'Backend Developer', score: 76 },
      { role: 'ml_engineer', label: 'ML Engineer', score: 45 },
    ],
    reasoning: 'Strong full stack work. Built demo.',
  },
  resume_bullets: [
    { project_name: 'demo', repo_url: 'https://github.com/octocat/demo', bullets: ['Built demo with Python and React'] },
  ],
  top_repos: [
    { name: 'demo', description: 'Demo repo', language: 'Python', stars: 5, total_commits: 10, html_url: 'https://github.com/octocat/demo' },
  ],
  badges: [],
  social_links: {},
  github_user_id: 583231,
};

describe('Results Dossier page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('loads results immediately without a blocking Star Gate and shows Top 3 roles + tabs', async () => {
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
      expect(screen.getByText('The Octocat')).toBeInTheDocument();
    });

    // No blocking Star Gate
    expect(screen.queryByText(/One small step/i)).toBeNull();

    // Above-the-fold Top 3 Role Matches
    expect(screen.getByText(/Full Stack Developer/i)).toBeInTheDocument();
    expect(screen.getByText('88%')).toBeInTheDocument();

    // Action bar controls
    expect(screen.getByRole('button', { name: /download png/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /share/i })).toBeInTheDocument();

    // Tab switching
    fireEvent.click(screen.getByRole('tab', { name: /Career Fit/i }));
    expect(screen.getByRole('heading', { name: /TOP CAREER MATCHES/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Resume Kit/i }));
    expect(screen.getByText(/Built demo with Python and React/i)).toBeInTheDocument();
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

  it('does not render duplicate copy toasts when Copy All is clicked in Resume Kit tab', async () => {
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
      expect(screen.getByRole('tab', { name: /Resume Kit/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Resume Kit/i }));
    fireEvent.click(screen.getByRole('button', { name: /Copy Plain Text/i }));

    await waitFor(() => {
      const toasts = screen.getAllByText(/Copied/i);
      expect(toasts.length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.queryAllByText(/Copied to clipboard/i)).toHaveLength(1);
  });
});
