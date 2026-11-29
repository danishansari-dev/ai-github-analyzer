import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GitHubStats from '../GitHubStats';
import ScoreRing from '../ScoreRing';
import ProfileCard from '../ProfileCard';
import OrbitingSkills from '../OrbitingSkills';

describe('Component fixes', () => {
  it('GitHubStats removes failed widget wrapper instead of leaving img-placeholder', () => {
    const { container } = render(<GitHubStats username="octocat" userId={123} />);
    const leetcodeImg = screen.getByAltText('LeetCode Stats');
    fireEvent.error(leetcodeImg);
    expect(screen.queryByAltText('LeetCode Stats')).toBeNull();
    // Ensure no orphaned img-placeholder remains without an img child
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
    expect(screen.queryByText('DOMAINS')).toBeNull();
  });

  it('OrbitingSkills TechStackPanel does not duplicate skills across categories', () => {
    render(<OrbitingSkills skills={['Vite', 'GraphQL', 'Power BI']} />);
    const centerBtn = screen.getByTitle('View full tech stack');
    fireEvent.click(centerBtn);

    expect(screen.getAllByText('Vite')).toHaveLength(1);
    expect(screen.getAllByText('GraphQL')).toHaveLength(1);
    expect(screen.getAllByText('Power BI')).toHaveLength(1);
  });
});
