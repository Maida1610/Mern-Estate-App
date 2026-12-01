import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OAuth from "../components/OAuth";
import AuthCard from "../components/AuthCard.jsx";

export const SignUp = () => {
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch(`${API}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setLoading(false);
      if (data.success === false) return setError(data.message);
      setError(null);
      navigate("/sign-in");
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  return (
    <AuthCard title="Create your account" subtitle="It takes a minute. No fees to list a property.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div><label className="label" htmlFor="username">Username</label><input type="text" id="username" required className="input" onChange={handleChange} /></div>
        <div><label className="label" htmlFor="email">Email</label><input type="email" id="email" required className="input" onChange={handleChange} /></div>
        <div><label className="label" htmlFor="password">Password</label><input type="password" id="password" required minLength={6} className="input" onChange={handleChange} /></div>
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button disabled={loading} className="btn-primary">{loading ? "Creating..." : "Create account"}</button>
        <div className="flex items-center gap-3 text-xs text-muted"><hr className="flex-1 border-line" />or<hr className="flex-1 border-line" /></div>
        <OAuth />
      </form>
      <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link to="/sign-in" className="font-semibold text-brand">Sign in</Link></p>
    </AuthCard>
  );
};
