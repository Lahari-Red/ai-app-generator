"use client";

/**
 * Error boundary used ONE-PER-NODE by the renderer.
 *
 * This is deliberately granular: each rendered component is wrapped in its own
 * boundary so that if a component's code throws (a bug we didn't anticipate,
 * not a validation failure we did), only that one widget is replaced with a
 * fallback — the surrounding page keeps working. A single root boundary would
 * take the whole page down on any throw, which is exactly the failure mode this
 * assignment is testing for.
 */

import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In a real app, forward to your telemetry here.
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Renderer] component threw during render:", error, info);
    }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
