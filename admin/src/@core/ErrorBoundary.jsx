import React from "react";
import { TASK_STATUS_COLORS } from "../constants/colors";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Error caught by boundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 16, color: TASK_STATUS_COLORS.rejected }}>Something went wrong.</div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
