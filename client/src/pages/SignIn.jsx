import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signInStart, signInSuccess, signInFailure } from "../redux/user/userSlice.js";
import OAuth from "../components/OAuth.jsx";
import AuthCard from "../components/AuthCard.jsx";

export const SignIn = () => {
  const [formData, setFormData] = useState({});
  const { loading, error } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const dispatch = useDispatch();
  const API = import.meta.env.VITE_API_URL;
  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(signInStart());
      const res = await fetch(`${API}/api/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) return dispatch(signInFailure(data.message));
      dispatch(signInSuccess(data));
      navigate(from, { replace: true });
    } catch (err) {
      dispatch(signInFailure(err.message));
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to post properties and manage your listings.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div><label className="label" htmlFor="email">Email</label><input type="email" id="email" required className="input" onChange={handleChange} /></div>
        <div><label className="label" htmlFor="password">Password</label><input type="password" id="password" required className="input" onChange={handleChange} /></div>
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button disabled={loading} className="btn-primary">{loading ? "Signing in..." : "Sign in"}</button>
        <div className="flex items-center gap-3 text-xs text-muted"><hr className="flex-1 border-line" />or<hr className="flex-1 border-line" /></div>
        <OAuth />
      </form>
      <p className="mt-6 text-center text-sm text-muted">New here? <Link to="/sign-up" className="font-semibold text-brand">Create an account</Link></p>
    </AuthCard>
  );
};
