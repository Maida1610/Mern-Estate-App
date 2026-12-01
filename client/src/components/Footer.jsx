import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white py-8 text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
        <span className="font-bold text-brand">Estate<span className="text-accent">Hub</span></span>
        <nav className="flex gap-5"><Link to="/">Home</Link><Link to="/search">Search</Link><Link to="/about">About</Link></nav>
        <span>© 2026 EstateHub, Lahore</span>
      </div>
    </footer>
  );
}
