import { Component } from "react";
import Button from "../components/ui/Button";
import StateMessage from "../components/ui/StateMessage";

/** Shown when a page's code can't be downloaded, or the page crashes. */
export default class PageErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className={this.props.className}>
        <StateMessage
          tone="error"
          title="Couldn't open this page"
          action={
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Reload
            </Button>
          }
        >
          Check your connection, then reload.
        </StateMessage>
      </div>
    );
  }
}
