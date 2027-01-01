import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Bot,
    Check,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Pause,
    Play
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

function ChatDemo() {
    const [paused, setPaused] = useState(false);

    return (
        <section className="login-demo-wrap" aria-label="AI support conversation preview">
            <div className="login-demo-heading">
                <span>AI support in action</span>
                <button
                    type="button"
                    className="login-demo-control"
                    aria-label={paused ? "Play chat demo" : "Pause chat demo"}
                    onClick={() => setPaused(value => !value)}
                >
                    {paused ? <Play size={14} /> : <Pause size={14} />}
                    <span>{paused ? "Play" : "Pause"}</span>
                </button>
            </div>
            <div
                className={`login-demo${paused ? " is-paused" : ""}`}
                aria-hidden="true"
            >
                <div className="demo-message demo-customer demo-first">
                    Where is my order?
                </div>
                <div className="demo-message demo-assistant demo-typing">
                    <span className="demo-dots"><i /><i /><i /></span>
                    <span>AI is replying</span>
                </div>
                <div className="demo-message demo-assistant demo-answer">
                    Your order is on its way and should arrive tomorrow.
                </div>
                <div className="demo-source">
                    <span className="demo-source-mark" />
                    Source: Shipping policy
                </div>
                <div className="demo-message demo-customer demo-second">
                    Can you make an exception for a refund?
                </div>
                <div className="demo-handoff">
                    <span className="demo-agent-mark">A</span>
                    <span>A human agent will be with you shortly.</span>
                    <span className="demo-live-dot" />
                </div>
            </div>
            <p className="sr-only">
                A customer asks where their order is. The AI responds that it should arrive tomorrow, citing the shipping policy. The customer asks for a refund exception and the conversation is handed off to a human agent.
            </p>
        </section>
    );
}

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [status, setStatus] = useState("idle");
    const [error, setError] = useState("");
    const [recoveryMessage, setRecoveryMessage] = useState("");

    const handleSubmit = async event => {
        event.preventDefault();
        if (status === "loading" || status === "success") return;

        const normalizedEmail = email.trim();
        if (!normalizedEmail) {
            setStatus("error");
            setError("Enter your email address.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setStatus("error");
            setError("Enter a valid email address, such as name@company.com.");
            return;
        }
        if (!password) {
            setStatus("error");
            setError("Enter your password.");
            return;
        }

        setError("");
        setRecoveryMessage("");
        setStatus("loading");

        try {
            await login(normalizedEmail, password);
            setStatus("success");
            window.setTimeout(() => {
                navigate("/dashboard", { replace: true });
            }, 400);
        } catch (loginError) {
            const message = loginError.response?.data?.message;
            setError(
                message === "Invalid credentials"
                    ? "Email or password is incorrect. Check your details and try again."
                    : message ||
                      loginError.message ||
                      "We couldn't sign you in. Please try again."
            );
            setStatus("error");
        }
    };

    const clearMessages = () => {
        if (status === "error") {
            setStatus("idle");
            setError("");
        }
        setRecoveryMessage("");
    };

    const invalidCredentials = status === "error" &&
        error.startsWith("Email or password is incorrect");

    return (
        <main className="login-page">
            <section className="login-brand-panel" aria-label="AI Support">
                <div className="login-brand-content">
                    <div className="login-logo">
                        <span className="login-logo-mark"><Bot size={20} strokeWidth={2} /></span>
                        <span>AI Support</span>
                    </div>

                    <div className="login-brand-main">
                        <h1>Smarter support.<br />Clearer answers.</h1>
                        <ChatDemo />
                    </div>

                    <footer className="login-brand-footer">
                        AI Customer Support Platform
                    </footer>
                </div>
            </section>

            <section className="login-form-panel" aria-labelledby="login-title">
                <div className="login-form-content">
                    <div className="login-mobile-logo">
                        <span className="login-logo-mark"><Bot size={19} strokeWidth={2} /></span>
                        <span>AI Support</span>
                    </div>

                    <div className="login-form-intro">
                        <h2 id="login-title">Welcome back</h2>
                        <p>Sign in to your owner workspace.</p>
                    </div>

                    <form className="login-form" onSubmit={handleSubmit} noValidate>
                        <div className="login-field">
                            <label htmlFor="owner-email">Email address</label>
                            <div className={`login-input-wrap${status === "error" && error.startsWith("Enter") && error.includes("email") ? " has-error" : ""}`}>
                                <Mail size={17} aria-hidden="true" />
                                <input
                                    id="owner-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={event => {
                                        setEmail(event.target.value);
                                        clearMessages();
                                    }}
                                    placeholder="you@company.com"
                                    aria-invalid={(status === "error" && error.includes("email")) || invalidCredentials}
                                    aria-describedby={status === "error" && error.includes("email") ? "login-error" : undefined}
                                />
                            </div>
                        </div>

                        <div className="login-field">
                            <div className="login-label-row">
                                <label htmlFor="owner-password">Password</label>
                                <button
                                    type="button"
                                    className="login-text-link"
                                    onClick={() => {
                                        setRecoveryMessage("Password reset isn't available yet. Contact your workspace administrator for help.");
                                        setError("");
                                        if (status === "error") setStatus("idle");
                                    }}
                                >
                                    Forgot password?
                                </button>
                            </div>
                            <div className={`login-input-wrap${((status === "error" && error.startsWith("Enter your password")) || invalidCredentials) ? " has-error" : ""}`}>
                                <LockKeyhole size={17} aria-hidden="true" />
                                <input
                                    id="owner-password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={event => {
                                        setPassword(event.target.value);
                                        clearMessages();
                                    }}
                                    placeholder="Enter your password"
                                    aria-invalid={(status === "error" && error.startsWith("Enter your password")) || invalidCredentials}
                                    aria-describedby={status === "error" ? "login-error" : recoveryMessage ? "recovery-note" : undefined}
                                />
                                <button
                                    type="button"
                                    className="login-visibility"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    aria-pressed={showPassword}
                                    onClick={() => setShowPassword(value => !value)}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {status === "error" && (
                            <p id="login-error" className="login-message login-error" role="alert">
                                {error}
                            </p>
                        )}
                        {recoveryMessage && (
                            <p id="recovery-note" className="login-message login-note" role="status">
                                {recoveryMessage}
                            </p>
                        )}
                        {status === "success" && (
                            <p className="login-message login-success" role="status">
                                <Check size={16} aria-hidden="true" />
                                Signed in successfully. Opening your workspace…
                            </p>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={status === "loading" || status === "success"}
                        >
                            {status === "loading" ? (
                                <>
                                    <span className="login-spinner" aria-hidden="true" />
                                    Signing in…
                                </>
                            ) : status === "success" ? (
                                <>
                                    <Check size={17} aria-hidden="true" />
                                    Signed in
                                </>
                            ) : "Sign in"}
                        </button>
                    </form>

                    <p className="login-register">
                        Don’t have an account?{" "}
                        <Link to="/register">Create account</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
