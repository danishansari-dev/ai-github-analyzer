import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../Home';
import App from '../../App';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Home & Routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ total_analyzed: 0, total_visitors: 0 }) })
    );
  });

  it('normalizes pasted GitHub URLs and leading @ on submit', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Enter GitHub username/i);
    fireEvent.change(input, { target: { value: 'https://github.com/octocat/' } });
    fireEvent.submit(input.closest('form'));

    expect(mockNavigate).toHaveBeenCalledWith('/results/octocat');
  });

  it('renders visible background styling on Role Fit preview bars', () => {
    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const mlBar = container.querySelector('[data-role="ML Engineer"]');
    expect(mlBar).toBeTruthy();
    expect(mlBar.style.backgroundImage || mlBar.className).toMatch(/linear-gradient|bg-/);
  });

  it('renders a fallback 404 page for unknown routes instead of a blank screen', () => {
    window.history.pushState({}, '', '/nonexistent/path/here');
    const { container } = render(<App />);
    expect(container.textContent).toMatch(/404|not found|back home/i);
  });
});
