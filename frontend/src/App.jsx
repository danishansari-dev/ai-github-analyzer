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
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-5xl font-black mb-3">404</h1>
      <p className="text-gray-400 mb-8 max-w-md">
        Page not found. Enter a GitHub username on the home page to run an analysis.
      </p>
      <Link
        to="/"
        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors"
      >
        ← Back Home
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
