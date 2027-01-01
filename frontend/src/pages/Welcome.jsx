import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    Bot,
    Headset
} from "lucide-react";
import "./Welcome.css";

const accessOptions = [
    {
        title: "Company owner",
        description: "Manage your team, assistants and knowledge.",
        href: "/login",
        icon: Bot,
        highlight: "owner"
    },
    {
        title: "Support agent",
        description: "Reply to customer conversations.",
        href: "/agent/login",
        icon: Headset,
        highlight: "agent"
    }
];

function SupportDemo({ highlight }) {
    return (
        <section
            className="support-demo"
            data-highlight={highlight || ""}
            aria-labelledby="support-demo-title"
        >
            <header className="support-demo-header">
                <div>
                    <p className="support-demo-kicker">A connected support flow</p>
                    <h2 id="support-demo-title">From question to resolution</h2>
                </div>
                <span className="support-demo-badge">DEMO</span>
            </header>

            <div className="demo-transcript" aria-hidden="true">
                <div className="demo-bubble demo-customer demo-order-question">
                    Where is my order?
                </div>
                <div className="demo-bubble demo-assistant demo-order-answer">
                    It should arrive tomorrow.
                </div>
                <div className="demo-bubble demo-customer demo-refund-question">
                    Can I get a refund exception?
                </div>
                <div className="demo-bubble demo-agent demo-agent-answer">
                    A support agent will help you.
                </div>
            </div>

            <svg
                className="support-flow"
                viewBox="0 0 640 250"
                role="img"
                aria-labelledby="support-flow-title support-flow-description"
            >
                <title id="support-flow-title">Support conversation flow</title>
                <desc id="support-flow-description">
                    A customer connects to an AI assistant, which can hand off to a support agent. The knowledge base informs the AI assistant.
                </desc>
                <defs>
                    <marker
                        id="flow-arrow"
                        markerWidth="8"
                        markerHeight="8"
                        refX="6"
                        refY="4"
                        orient="auto"
                    >
                        <path d="M1 1 6 4 1 7" />
                    </marker>
                </defs>

                <path
                    id="flow-customer-ai"
                    className="flow-edge edge-customer-ai"
                    d="M158 91 H245"
                    markerEnd="url(#flow-arrow)"
                />
                <path
                    id="flow-ai-agent"
                    className="flow-edge edge-ai-agent"
                    d="M395 91 H482"
                    markerEnd="url(#flow-arrow)"
                />
                <path
                    id="flow-kb-ai"
                    className="flow-edge edge-kb-ai"
                    d="M320 196 V139"
                    markerEnd="url(#flow-arrow)"
                />

                <circle className="flow-dot flow-dot-customer" r="4">
                    <animateMotion
                        dur="14s"
                        repeatCount="indefinite"
                        calcMode="linear"
                        keyPoints="0;1;1;0"
                        keyTimes="0;0.18;0.52;1"
                    >
                        <mpath href="#flow-customer-ai" />
                    </animateMotion>
                    <animate
                        attributeName="opacity"
                        dur="14s"
                        repeatCount="indefinite"
                        values="0;1;1;0;0"
                        keyTimes="0;0.02;0.36;0.4;1"
                    />
                </circle>
                <circle className="flow-dot flow-dot-agent" r="4">
                    <animateMotion
                        dur="14s"
                        repeatCount="indefinite"
                        calcMode="linear"
                        keyPoints="0;0;1;1;0"
                        keyTimes="0;0.52;0.65;0.9;1"
                    >
                        <mpath href="#flow-ai-agent" />
                    </animateMotion>
                    <animate
                        attributeName="opacity"
                        dur="14s"
                        repeatCount="indefinite"
                        values="0;0;1;1;0;0"
                        keyTimes="0;0.5;0.53;0.88;0.92;1"
                    />
                </circle>

                <g className="flow-node node-customer">
                    <rect x="8" y="55" width="150" height="72" rx="12" />
                    <circle cx="34" cy="91" r="13" />
                    <text className="node-symbol" x="34" y="95">C</text>
                    <text className="node-label" x="54" y="95">Customer</text>
                </g>

                <g className="flow-node node-ai">
                    <rect x="245" y="55" width="150" height="72" rx="12" />
                    <circle cx="271" cy="91" r="13" />
                    <text className="node-symbol" x="271" y="95">AI</text>
                    <text className="node-label" x="292" y="95">AI assistant</text>
                </g>

                <g className="flow-node node-agent">
                    <rect x="482" y="55" width="150" height="72" rx="12" />
                    <circle cx="508" cy="91" r="13" />
                    <text className="node-symbol" x="508" y="95">A</text>
                    <text className="node-label" x="529" y="95">Support agent</text>
                </g>

                <g className="flow-node node-knowledge">
                    <rect x="245" y="196" width="150" height="46" rx="11" />
                    <circle cx="270" cy="219" r="11" />
                    <text className="node-symbol" x="270" y="223">KB</text>
                    <text className="node-label" x="290" y="223">Knowledge base</text>
                </g>
            </svg>

            <p className="sr-only">
                Demo conversation: A customer asks where their order is and the AI assistant replies that it should arrive tomorrow. In a second conversation, the customer asks for a refund exception and the AI hands the conversation to a support agent.
            </p>
        </section>
    );
}

export default function Welcome() {
    const [highlight, setHighlight] = useState("");

    return (
        <main className="welcome-page">
            <div className="welcome-shell">
                <header className="welcome-brand">
                    <span className="welcome-brand-icon" aria-hidden="true">
                        <Bot size={20} strokeWidth={2} />
                    </span>
                    <span>AI Support</span>
                </header>

                <div className="welcome-main">
                    <section className="welcome-content" aria-labelledby="welcome-title">
                        <div className="welcome-intro">
                            <h1 id="welcome-title">Welcome to AI Support</h1>
                            <p>Choose how you want to sign in.</p>
                        </div>

                        <nav className="welcome-options" aria-label="Sign in options">
                            {accessOptions.map(option => {
                                const Icon = option.icon;
                                return (
                                    <Link
                                        key={option.href}
                                        to={option.href}
                                        className="welcome-card"
                                        onMouseEnter={() => setHighlight(option.highlight)}
                                        onMouseLeave={() => setHighlight("")}
                                        onFocus={() => setHighlight(option.highlight)}
                                        onBlur={() => setHighlight("")}
                                    >
                                        <span className="welcome-card-icon" aria-hidden="true">
                                            <Icon size={21} strokeWidth={1.8} />
                                        </span>
                                        <span className="welcome-card-copy">
                                            <span className="welcome-card-title">{option.title}</span>
                                            <span className="welcome-card-description">{option.description}</span>
                                        </span>
                                        <ArrowRight className="welcome-card-arrow" size={18} aria-hidden="true" />
                                    </Link>
                                );
                            })}
                        </nav>
                    </section>

                    <SupportDemo highlight={highlight} />
                </div>
            </div>
        </main>
    );
}
