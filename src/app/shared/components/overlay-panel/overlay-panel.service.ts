import {
  ComponentRef, DestroyRef, Injector, Service, TemplateRef, Type, ViewContainerRef, inject,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, TemplatePortal } from '@angular/cdk/portal';

import { OverlayPanelComponentRef, OverlayPanelRef } from './overlay-panel-ref';

// Options for opening an overlay panel. Every field has a default, so the common full-window
// case needs no config at all.
export interface OverlayPanelConfig {
  // Fill the whole window (100%×100%, pinned top-left). When false, the panel is centred
  // and sized by its own content. Default true.
  fullWindow?: boolean;
  // Global panelClass applied to the overlay surface. Because the overlay renders at
  // <body> level, this class MUST be defined in a global stylesheet, not a component's.
  // Default 'picker-overlay-surface' (declared in src/styles/styles.scss).
  panelClass?: string | string[];
  // Render a dim backdrop behind the panel. Default false.
  hasBackdrop?: boolean;
  // Close when the backdrop is clicked (only meaningful with hasBackdrop). Default true.
  closeOnBackdropClick?: boolean;
  // Close when Escape is pressed. Default true.
  closeOnEscape?: boolean;
  // Block page scrolling behind the panel. Default true.
  blockScroll?: boolean;
  // When given, the panel auto-closes if the caller is destroyed while it is open, so the
  // caller does not have to wire its own DestroyRef.onDestroy disposal.
  destroyRef?: DestroyRef;
}

// Extra options for openComponent(). The overlay options above still apply.
export interface OverlayPanelComponentConfig<C> extends OverlayPanelConfig {
  // Input values to set on the mounted component, keyed by input name. Applied with
  // ComponentRef.setInput, so each triggers change detection like a normal template binding.
  inputs?: Partial<Record<keyof C & string, unknown>>;
  // Output handlers, keyed by output name. Each is subscribed to the component's matching
  // output (signal output() or EventEmitter) and unsubscribed automatically on close.
  outputs?: Partial<Record<keyof C & string, (value: unknown) => void>>;
  // Parent ViewContainerRef for the mounted component. Optional: when omitted the component
  // is created under the overlay's own injector. Pass the caller's to inherit its DI/providers.
  viewContainerRef?: ViewContainerRef;
  // Explicit injector for the mounted component (alternative to viewContainerRef).
  injector?: Injector;
}

// Any object that can be unsubscribed — covers both a signal output()'s OutputRefSubscription
// and an EventEmitter's rxjs Subscription, which is all the output shapes we subscribe to.
interface Unsubscribable {
  unsubscribe(): void;
}

// Opens an <ng-template> or a component as a CDK overlay panel and hands back a ref to control
// it. This replaces the per-component boilerplate of creating an OverlayRef, wiring Escape /
// backdrop / destroy cleanup, and attaching a portal. CDK (not a native popover) so the panel
// shares one stacking context with the global loader and every Material popup (mat-select,
// datepicker, …) and inherits the theme tokens set on <html>.
@Service()
export class OverlayPanelService {
  private readonly overlay = inject(Overlay);

  // Open an <ng-template>. `template` is the content (a `viewChild` TemplateRef). The CALLER's
  // `viewContainerRef` (inject it in the caller) makes the template's expressions run in the
  // caller's context, so bindings and event handlers in the panel resolve against the caller
  // component, not the overlay.
  open(
    template: TemplateRef<unknown>,
    viewContainerRef: ViewContainerRef,
    config: OverlayPanelConfig = {},
  ): OverlayPanelRef {
    const overlayRef = this.createOverlayRef(config);
    const panelRef = new OverlayPanelRef(overlayRef);
    this.wireDismiss(overlayRef, panelRef, config);
    overlayRef.attach(new TemplatePortal(template, viewContainerRef));
    return panelRef;
  }

  // Open a standalone component. Inputs and outputs are supplied through `config` instead of a
  // template binding, so no host <ng-template> is needed. The returned ref also exposes the
  // live component instance.
  openComponent<C>(
    component: Type<C>,
    config: OverlayPanelComponentConfig<C> = {},
  ): OverlayPanelComponentRef<C> {
    const overlayRef = this.createOverlayRef(config);
    const portal = new ComponentPortal(
      component,
      config.viewContainerRef ?? null,
      config.injector ?? null,
    );
    const componentRef: ComponentRef<C> = overlayRef.attach(portal);

    // Inputs first, so the component sees them before we subscribe to anything it emits.
    if (config.inputs) {
      for (const [name, value] of Object.entries(config.inputs)) {
        componentRef.setInput(name, value);
      }
    }

    const panelRef = new OverlayPanelComponentRef<C>(overlayRef, componentRef);
    this.wireDismiss(overlayRef, panelRef, config);

    // Subscribe to the requested outputs and drop the subscriptions when the panel closes.
    if (config.outputs) {
      const instance = componentRef.instance as Record<string, { subscribe(fn: (v: unknown) => void): Unsubscribable }>;
      const subs: Unsubscribable[] = [];
      const entries = Object.entries(config.outputs) as [string, ((v: unknown) => void) | undefined][];
      for (const [name, handler] of entries) {
        if (handler) {
          subs.push(instance[name].subscribe(handler));
        }
      }
      panelRef.onClose(() => {
        for (const s of subs) {
          s.unsubscribe();
        }
      });
    }

    return panelRef;
  }

  // Build the OverlayRef from the shared config, applying the full-window / centred defaults.
  private createOverlayRef(config: OverlayPanelConfig): OverlayRef {
    const {
      fullWindow = true,
      panelClass = 'picker-overlay-surface',
      hasBackdrop = false,
      blockScroll = true,
    } = config;

    const position = this.overlay.position().global();
    return this.overlay.create({
      hasBackdrop,
      panelClass,
      scrollStrategy: blockScroll
        ? this.overlay.scrollStrategies.block()
        : this.overlay.scrollStrategies.reposition(),
      ...(fullWindow
        ? { width: '100%', height: '100%', positionStrategy: position.top('0').left('0') }
        : { positionStrategy: position.centerHorizontally().centerVertically() }),
    });
  }

  // Wire every dismiss path to the SAME close() call. OverlayPanelRef.close() is idempotent,
  // so the overlay is disposed exactly once however the panel is dismissed.
  private wireDismiss(overlayRef: OverlayRef, panelRef: OverlayPanelRef, config: OverlayPanelConfig): void {
    const { hasBackdrop = false, closeOnBackdropClick = true, closeOnEscape = true, destroyRef } = config;

    if (closeOnEscape) {
      overlayRef.keydownEvents().subscribe((e) => {
        if (e.key === 'Escape') {
          panelRef.close();
        }
      });
    }
    if (hasBackdrop && closeOnBackdropClick) {
      overlayRef.backdropClick().subscribe(() => panelRef.close());
    }
    if (destroyRef) {
      destroyRef.onDestroy(() => panelRef.close());
    }
  }
}
