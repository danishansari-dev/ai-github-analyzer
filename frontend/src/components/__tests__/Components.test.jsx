import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GitHubStats from '../GitHubStats';
import ScoreRing from '../ScoreRing';
import ProfileCard from '../ProfileCard';
import TechStackGrid from '../TechStackGrid';

describe('Approach A Component specs', () => {
  it('GitHubStats renders native repo metrics and removes failed external widgets cleanly', () => {
    const mockData = {
      followers: 42,
      following: 12,
      public_repos: 18,
      top_repos: [
        { name: 'alpha', language: 'Python', stars: 15, total_commits: 120 },
        { name: 'beta', language: 'TypeScript', stars: 9, total_commits: 60 },
      ],
    };
    const { container } = render(<GitHubStats username="octocat" userId={123} data={mockData} />);
    expect(screen.getByText('Repository Impact')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('24')).toBeInTheDocument();

    const leetcodeImg = screen.getByAltText('LeetCode Stats');
    fireEvent.error(leetcodeImg);
    expect(screen.queryByAltText('LeetCode Stats')).toBeNull();
    const placeholders = Array.from(container.querySelectorAll('.img-placeholder'));
    placeholders.forEach((el) => {
      expect(el.querySelector('img')).not.toBeNull();
    });
  });

  it('ScoreRing clamps invalid/out-of-range scores safely', () => {
    render(<ScoreRing score={145} />);
    expect(screen.getByText('100')).toBeInTheDocument();

    const { rerender } = render(<ScoreRing score={NaN} />);
    rerender(<ScoreRing score={NaN} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('ProfileCard hides DOMAINS heading when domains is empty', () => {
    render(
      <ProfileCard
        username="octocat"
        data={{ name: 'Octocat', avatar_url: 'a.png', stack: { domains: [] }, badges: [] }}
      />
    );
    expect(screen.queryByText(/DOMAINS/i)).toBeNull();
  });

  it('TechStackGrid displays all detected skills categorized without duplicates', () => {
    render(<TechStackGrid skills={['Vite', 'GraphQL', 'Power BI', 'Python']} />);
    expect(screen.getAllByText('Vite')).toHaveLength(1);
    expect(screen.getAllByText('GraphQL')).toHaveLength(1);
    expect(screen.getAllByText('Power BI')).toHaveLength(1);
    expect(screen.getAllByText('Python')).toHaveLength(1);
  });
});
