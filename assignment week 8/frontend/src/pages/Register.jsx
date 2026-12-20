import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/login", { state: { message: "Account created. Please log in." } });
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="auth-page"><section className="auth-art"><a className="brand" href="/login"><span className="brand-mark">✓</span>Daymark</a><blockquote>Start with one thing.<br /><em>Then another.</em></blockquote><p>A LITTLE MORE CLARITY, EVERY DAY</p></section><section className="auth-form-wrap"><div className="auth-form"><p className="eyebrow">MAKE IT YOURS</p><h1>Create your account.</h1><p>Your tasks stay private to you.</p><form className="auth-fields" onSubmit={handleSubmit}><label>Name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></label><label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p role="alert" className="auth-error">{error}</p>}<button className="primary-button auth-submit" type="submit" disabled={submitting}>{submitting ? "Creating account…" : "Create account"}<span aria-hidden="true">↗</span></button></form><p className="auth-foot">Already have an account? <Link to="/login">Sign in</Link></p></div></section></main>;
}
