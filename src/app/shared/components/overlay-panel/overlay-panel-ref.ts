import { OverlayRef } from '@angular/cdk/overlay';
import { ComponentRef, signal } from '@angular/core';

// Handle returned by OverlayPanelService.open(). It owns a single open panel: the caller
// keeps the ref, reads `open()` to know if it is still showing, and calls `close()` to tear
// it down. All disposal goes through here, so the CDK OverlayRef never leaks to the caller.
export class OverlayPanelRef {
  private readonly _open = signal(true);
  // True while the panel is attached; flips to false once it has closed (for any reason).
  readonly open = this._open.asReadonly();

  // Callbacks to run once, when the panel closes. Cleared after they fire.
  private closeHandlers: Array<() => void> = [];

  constructor(private readonly overlayRef: OverlayRef) {}

  // Register a callback fired exactly once, when this panel closes — whether that was a
  // close() call, Escape, a backdrop click, or the caller being destroyed. If the panel is
  // already closed, the callback runs immediately.
  onClose(fn: () => void): void {
    if (!this._open()) {
      fn();
      return;
    }
    this.closeHandlers.push(fn);
  }

  // Tear down the overlay and run the close handlers. Idempotent: extra calls are no-ops,
  // so it is safe to wire to several close triggers at once.
  close(): void {
    if (!this._open()) {
      return;
    }
    this._open.set(false);
    this.overlayRef.dispose();
    const handlers = this.closeHandlers;
    this.closeHandlers = [];
    for (const fn of handlers) {
      fn();
    }
  }
}

// Handle returned by OverlayPanelService.openComponent(). Same control surface as
// OverlayPanelRef, plus access to the live component instance (e.g. to read a result the
// component exposes as a signal, or call a method on it while it is open).
export class OverlayPanelComponentRef<C> extends OverlayPanelRef {
  constructor(
    overlayRef: OverlayRef,
    // The CDK component ref for the mounted component. Disposed with the overlay by close().
    readonly componentRef: ComponentRef<C>,
  ) {
    super(overlayRef);
  }

  // The mounted component instance.
  get instance(): C {
    return this.componentRef.instance;
  }
}
