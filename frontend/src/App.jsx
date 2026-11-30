import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Results from './pages/Results';

const apiUrl = import.meta.env.VITE_API_URL || '';

// Module-level guard prevents React StrictMode double-mounting from firing
// duplicate /api/track-visit requests in the same session.
let visitTrackedInFlight = false;

/**
 * Fallback view for unknown routes so mistyped URLs never render a blank page.
 * @returns {JSX.Element} 404 fallback page
 */
function NotFound() {
  return (
    <div className="min-h-screen bg-[#0b0d14] text-[#eef0f5] flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs text-[#7a8296] mb-3 tabular-nums">404</p>
      <h1 className="text-3xl font-medium tracking-[-0.02em] mb-3">Page not found</h1>
      <p className="text-sm text-[#a3a9b8] mb-8 max-w-md leading-relaxed">
        Enter a GitHub username on the home page to generate a profile dossier.
      </p>
      <Link
        to="/"
        className="px-4 py-2 rounded-lg bg-[#eef0f5] hover:bg-white text-[#0b0d14] font-medium text-sm transition-colors duration-150"
      >
        Back home
      </Link>
    </div>
  );
}

/**
 * App — Root component that sets up client-side routing.
 * We use BrowserRouter for clean URLs (no hash fragments).
 * @returns {JSX.Element} Router tree
 */
function App() {
  useEffect(() => {
    if (!sessionStorage.getItem('visited') && !visitTrackedInFlight) {
      visitTrackedInFlight = true;
      fetch(`${apiUrl}/api/track-visit`, { method: 'POST' })
        .then(response => {
          if (response.ok) {
            sessionStorage.setItem('visited', 'true');
          } else {
            visitTrackedInFlight = false;
          }
        })
        .catch(() => {
          visitTrackedInFlight = false;
        });
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/results/:username" element={<Results />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
