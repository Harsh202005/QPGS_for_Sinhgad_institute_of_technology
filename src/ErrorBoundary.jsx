import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", background: "#060d1f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif", color: "#e2e8f0", gap: "16px" }}>
          <div style={{ fontSize: "64px" }}>⚠️</div>
          <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "800" }}>Something went wrong</h1>
          <p style={{ color: "#64748b", margin: 0 }}>An unexpected error occurred. Please try refreshing the page.</p>
          <button
            onClick={() => window.location.reload()}
            style={{ padding: "12px 28px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: "10px", color: "#fff", fontWeight: "700", border: "none", cursor: "pointer", fontSize: "14px", boxShadow: "0 4px 16px rgba(99,102,241,0.4)" }}>
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
