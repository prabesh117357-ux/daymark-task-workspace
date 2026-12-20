import { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { await login(email, password); navigate("/dashboard"); }
    catch (err) { setError(err.message || "Login failed"); }
    finally { setSubmitting(false); }
  }

  return <main className="auth-page"><section className="auth-art"><a className="brand" href="/login"><span className="brand-mark">✓</span>Daymark</a><blockquote>Find your focus.<br /><em>Follow it through.</em></blockquote><p>A LITTLE MORE CLARITY, EVERY DAY</p></section><section className="auth-form-wrap"><div className="auth-form"><p className="eyebrow">WELCOME BACK</p><h1>Pick up where you left off.</h1><p>Sign in to see what’s on your list.</p>{location.state?.message && <p role="status" className="auth-error">{location.state.message}</p>}<form className="auth-fields" onSubmit={handleSubmit}><label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p role="alert" className="auth-error">{error}</p>}<button className="primary-button auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}<span aria-hidden="true">↗</span></button></form><p className="auth-foot">New to Daymark? <Link to="/register">Create an account</Link></p></div></section></main>;
}
