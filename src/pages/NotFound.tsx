import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-2xl px-6 pb-16 pt-36 text-center">
      <h1 className="mb-4 text-4xl font-bold">Page not found</h1>
      <p className="mb-8 text-white">Check the address or choose where to go next.</p>
      <nav aria-label="Find a page" className="flex flex-wrap justify-center gap-6">
        <Link className="underline" to="/">Home</Link>
        <Link className="underline" to="/blog/">Blog</Link>
        <Link className="underline" to="/events/">Events</Link>
      </nav>
    </main>
  );
}
