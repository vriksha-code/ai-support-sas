import { useState } from "react";
import {
    Link,
    useNavigate,
    useSearchParams
} from "react-router-dom";
import {
    Bot,
    Building2,
    Eye,
    EyeOff,
    Headset,
    LockKeyhole,
    Mail
} from "lucide-react";
import { useAgentAuth } from "../context/AgentAuthContext";

export default function AgentLogin() {
    const { login } = useAgentAuth();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const legacyCompanyId = params.get("companyId") || "";
    const companyName = params.get("companyName")?.trim().slice(0, 100);
    const [companyCode, setCompanyCode] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async event => {
        event.preventDefault();
        if (loading) return;

        const normalizedEmail = email.trim();

        if ((!legacyCompanyId && !companyCode.trim()) || !normalizedEmail || !password) {
            setError("Enter your company code, work email and password.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError("Enter a valid work email address.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            await login({
                ...(legacyCompanyId
                    ? { companyId: legacyCompanyId }
                    : { companyCode: companyCode.trim() }),
                email: normalizedEmail,
                password
            });
            navigate("/agent/dashboard", { replace: true });
        } catch (loginError) {
            setError(
                loginError.response?.data?.message ||
                loginError.message ||
                "Unable to sign in. Check your details and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-[minmax(0,1.15fr)_520px] bg-white">
            <section className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-14">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white text-slate-950 flex items-center justify-center">
                        <Bot size={21} />
                    </div>
                    <span className="font-semibold">AI Support</span>
                </div>
                <div className="max-w-xl">
                    <p className="text-indigo-300 text-sm font-medium mb-5">Agent workspace</p>
                    <h1 className="text-[52px] leading-[1.05] font-semibold tracking-[-0.04em]">
                        Great support<br />starts with you.
                    </h1>
                    <p className="mt-6 text-slate-400 text-base max-w-md leading-7">
                        Sign in to manage live conversations and help customers get the answers they need.
                    </p>
                </div>
                <p className="text-xs text-slate-500">AI Customer Support Platform</p>
            </section>

            <main className="flex items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-md">
                    <div className="lg:hidden flex items-center gap-2 mb-10">
                        <Bot className="text-indigo-600" />
                        <span className="font-semibold">AI Support</span>
                    </div>

                    <div className="h-11 w-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-6">
                        <Headset size={21} />
                    </div>
                    <h2 className="text-[30px] font-semibold tracking-tight">Agent sign in</h2>
                    <p className="text-sm text-slate-500 mt-2 mb-6">
                        {companyName
                            ? `Sign in to ${companyName}'s support team.`
                            : "Sign in to your company support workspace."}
                    </p>

                    {companyName && (
                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 mb-6">
                            <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-semibold text-sm">
                                {companyName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] uppercase tracking-wider text-slate-400">Company workspace</p>
                                <p className="text-sm font-medium truncate">{companyName}</p>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                        {!legacyCompanyId && (
                            <div>
                                <label htmlFor="company-code" className="text-[13px] font-medium">Company code</label>
                                <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-3.5 mt-2 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-50">
                                    <Building2 size={17} className="text-slate-400" />
                                    <input
                                        id="company-code"
                                        value={companyCode}
                                        onChange={event => {
                                            setCompanyCode(event.target.value.toUpperCase());
                                            setError("");
                                        }}
                                        placeholder="e.g. TECHSTORE-A1B2C3"
                                        autoComplete="organization"
                                        className="w-full py-3 outline-none text-sm"
                                    />
                                </div>
                            </div>
                        )}
                        {legacyCompanyId && (
                            <p className="text-xs text-slate-500">
                                Using a company-specific sign-in link.
                            </p>
                        )}

                        <div>
                            <label htmlFor="agent-email" className="text-[13px] font-medium">Work email</label>
                            <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-3.5 mt-2 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-50">
                                <Mail size={17} className="text-slate-400" />
                                <input
                                    id="agent-email"
                                    type="email"
                                    value={email}
                                    onChange={event => {
                                        setEmail(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="you@company.com"
                                    autoComplete="username"
                                    className="w-full py-3 outline-none text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="agent-password" className="text-[13px] font-medium">Password</label>
                            <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-3.5 mt-2 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-50">
                                <LockKeyhole size={17} className="text-slate-400" />
                                <input
                                    id="agent-password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={event => {
                                        setPassword(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    className="w-full py-3 outline-none text-sm"
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    onClick={() => setShowPassword(value => !value)}
                                    className="text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors"
                        >
                            {loading ? "Signing in..." : "Sign in to agent workspace"}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-500">
                        Company owner?{" "}
                        <Link to="/login" className="text-indigo-600 font-semibold">Owner sign in</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}
