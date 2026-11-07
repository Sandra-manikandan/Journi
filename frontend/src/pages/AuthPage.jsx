import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import FormField from "../components/FormField";
import { getErrorMessage } from "../utils/format";

function AuthPage({ mode = "login" }) {
    const isSignup = mode === "signup";
    const { login, signup } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const cleanUsername = username.trim();

        if (cleanUsername.length < 3) {
            setError("Your username needs at least 3 characters.");
            return;
        }

        if (password.length < 6) {
            setError("Your password needs at least 6 characters.");
            return;
        }

        if (isSignup && password !== confirmPassword) {
            setError("The two passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            if (isSignup) {
                await signup(cleanUsername, password);
            } else {
                await login(cleanUsername, password);
            }

            navigate(location.state?.from || "/trips", { replace: true });
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <section className="auth-panel">
                <Link to="/" className="auth-brand">
                    <span className="brand-mark" aria-hidden="true">✦</span>
                    <span>Journi</span>
                </Link>

                <div className="auth-panel-copy">
                    <p className="eyebrow eyebrow-light">YOUR TRAVEL NOTEBOOK</p>
                    <h1>Every trip has a story worth keeping.</h1>
                    <p>
                        Plan the journey, remember the details, and turn the trips
                        that worked into a journal you can come back to.
                    </p>
                </div>

                <ul className="auth-benefits">
                    <li><span>01</span> Keep every trip private to your account.</li>
                    <li><span>02</span> Track partners, budget, food, places and transport.</li>
                    <li><span>03</span> Rate the trip and write a dated journal.</li>
                </ul>
            </section>

            <section className="auth-form-wrap">
                <div className="auth-card">
                    <p className="eyebrow">
                        {isSignup ? "START YOUR NOTEBOOK" : "WELCOME BACK"}
                    </p>

                    <h2>
                        {isSignup ? "Create your account" : "Log in to Journi"}
                    </h2>

                    <p className="auth-subtitle">
                        {isSignup
                            ? "No sample trips, no clutter. Your notebook starts empty and fills up with your own journeys."
                            : "Your trips, plans and journals are waiting for you."}
                    </p>

                    {error && (
                        <div className="error-banner auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <FormField label="Username">
                            <input
                                type="text"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                placeholder="your-name"
                                autoComplete="username"
                                minLength={3}
                                maxLength={40}
                                required
                            />
                        </FormField>

                        <FormField label="Password" hint={isSignup ? "At least 6 characters." : undefined}>
                            <input
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="••••••••"
                                autoComplete={isSignup ? "new-password" : "current-password"}
                                minLength={6}
                                required
                            />
                        </FormField>

                        {isSignup && (
                            <FormField label="Confirm password">
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                />
                            </FormField>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-block"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Please wait..."
                                : isSignup
                                  ? "Create my account"
                                  : "Log in"}
                        </button>
                    </form>

                    <p className="auth-switch">
                        {isSignup ? "Already have an account?" : "New to Journi?"}{" "}
                        <Link to={isSignup ? "/login" : "/signup"}>
                            {isSignup ? "Log in" : "Create an account"}
                        </Link>
                    </p>
                </div>
            </section>
        </div>
    );
}

export default AuthPage;
