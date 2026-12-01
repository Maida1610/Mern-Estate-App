import { FaSearch } from "react-icons/fa";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";

const link = ({ isActive }) =>
  `hidden text-sm font-medium sm:inline ${isActive ? "text-brand" : "text-muted hover:text-ink"}`;

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { search } = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(search);
    params.set("searchTerm", searchTerm);
    navigate(`/search?${params.toString()}`);
  };

  useEffect(() => {
    const term = new URLSearchParams(search).get("searchTerm");
    if (term) setSearchTerm(term);
  }, [search]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:gap-8">
        <Link to="/" className="text-xl font-extrabold text-brand">
          Estate<span className="text-accent">Hub</span>
        </Link>
        <form onSubmit={handleSubmit} className="flex flex-1 items-center rounded-md border border-line bg-paper px-3 sm:max-w-sm">
          <input
            type="text"
            placeholder="Search by name..."
            aria-label="Search listings"
            className="w-full bg-transparent py-2 text-sm focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button aria-label="Search"><FaSearch className="text-muted" /></button>
        </form>
        <nav className="ml-auto flex items-center gap-5">
          <NavLink to="/" className={link}>Home</NavLink>
          <NavLink to="/about" className={link}>About</NavLink>
          <Link to="/create-listing" className="btn-accent hidden sm:inline-flex">Post property</Link>
          <Link to="/profile">
            {currentUser ? (
              <img className="h-9 w-9 rounded-full border border-line object-cover" src={currentUser.avatar} alt="Your profile" />
            ) : (
              <span className="btn-ghost">Sign in</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
