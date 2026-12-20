# Overlay Panel

A small, reusable wrapper around the Angular CDK Overlay. It opens either an
`<ng-template>` or a standalone component as a floating panel and gives you back a
handle to control and close it. It removes the per-component boilerplate of creating
an `OverlayRef`, wiring the Escape / backdrop / destroy cleanup, and attaching a portal.

- `overlay-panel.service.ts` — `OverlayPanelService`, the entry point.
- `overlay-panel-ref.ts` — `OverlayPanelRef` / `OverlayPanelComponentRef`, the handles.

## Why this exists (and why CDK, not a native dialog)

A panel's content is declared somewhere in a component, but it must be **rendered
outside that component's DOM subtree** — at `<body>` level — so it can float above the
toolbar, the sidebar, and everything else regardless of where its host sits in the tree.

We use the **CDK Overlay** rather than the native `<dialog>` / popover API because the
rest of the app already lives in CDK's stacking system: the global loader and every
Angular Material popup (`mat-select`, datepicker, tooltip, …) are CDK overlays. Using CDK
means our panel shares that one z-index/stacking context — Material popups opened from
inside the panel compose correctly above it — and it inherits the theme CSS custom
properties set on the `<html>` element.

## The three underlying pieces

The service hides these, but they are what actually make it work:

1. **The content** — either an `<ng-template>` (dormant markup; nothing renders until
   attached) or a component class.
2. **The CDK `OverlayRef`** — a container the CDK renders at `<body>` level, configured
   with size, position, scroll strategy, backdrop, and a CSS `panelClass`.
3. **A portal** — the glue that renders (1) into (2):
   - `TemplatePortal` for a template,
   - `ComponentPortal` for a component.

`overlayRef.attach(portal)` mounts the content; `overlayRef.dispose()` tears it all down.

## The `ViewContainerRef` detail (template mode)

`OverlayPanelService` is a root singleton, so it has **no view of its own**. A
`TemplatePortal` needs a `ViewContainerRef` to define the context the template's
expressions run in. That is why `open()` takes the **caller's** `ViewContainerRef` as a
parameter: it makes the template's bindings and event handlers (e.g. `(uploaded)=...`,
`closeUpload()`) resolve against the **caller component**, not the overlay. This is the
one thing the service cannot obtain on its own.

In component mode (`openComponent`), a `ViewContainerRef` is optional — pass one only if
the mounted component needs to inherit the caller's DI/providers.

## One close path

Every way a panel can be dismissed — a `close()` call, the Escape key, a backdrop click,
or the caller being destroyed — funnels into the **same** `OverlayPanelRef.close()`.
That method is **idempotent** (guarded by an internal `open` signal), so the underlying
`OverlayRef.dispose()` runs exactly once no matter how many triggers fire. This is why
the call site no longer needs separate bookkeeping for "dispose on destroy, and also on
Escape, and also on the close button".

## API

### `open(template, viewContainerRef, config?) → OverlayPanelRef`

Opens an `<ng-template>`.

### `openComponent(component, config?) → OverlayPanelComponentRef<C>`

Opens a standalone component. Inputs/outputs are supplied via `config` (see below)
instead of a template binding, so no host `<ng-template>` is required. The returned ref
adds `.instance` and `.componentRef`.

### `OverlayPanelConfig`

| Field                  | Default                   | Meaning                                                             |
| ---------------------- | ------------------------- | ------------------------------------------------------------------ |
| `fullWindow`           | `true`                    | `100%×100%` pinned top-left; when `false`, centred and content-sized |
| `panelClass`           | `'picker-overlay-surface'`| Global CSS class on the surface (**must be a global style**)        |
| `hasBackdrop`          | `false`                   | Render a dim backdrop behind the panel                             |
| `closeOnBackdropClick` | `true`                    | Backdrop click closes (only applies when `hasBackdrop`)           |
| `closeOnEscape`        | `true`                    | Escape key closes                                                  |
| `blockScroll`          | `true`                    | Lock page scrolling behind the panel                              |
| `destroyRef`           | —                         | When given, the panel auto-closes if the caller is destroyed       |

### `OverlayPanelComponentConfig<C>` (extends the above)

| Field              | Meaning                                                                        |
| ------------------ | ----------------------------------------------------------------------------- |
| `inputs`           | Values set via `ComponentRef.setInput` (each triggers change detection)        |
| `outputs`          | Handlers subscribed to the component's outputs; unsubscribed on close          |
| `viewContainerRef` | Optional parent VCR so the component inherits the caller's DI                  |
| `injector`         | Optional explicit injector (alternative to `viewContainerRef`)                 |

### `OverlayPanelRef`

- `open` — a readonly signal, `true` while the panel is showing.
- `close()` — tear down; idempotent.
- `onClose(fn)` — run `fn` once when the panel closes (runs immediately if already closed).

### `OverlayPanelComponentRef<C>` (extends `OverlayPanelRef`)

- `instance` — the live component instance.
- `componentRef` — the CDK `ComponentRef<C>`.

## Usage — template mode

```html
<!-- The panel content; dormant until attached. -->
<ng-template #myPanel>
  <div class="picker-overlay-panel" cdkTrapFocus>
    <app-picker-panel (onPickerClose)="closePanel()" [title]="'Title'">
      <app-my-content (done)="onDone($event)"></app-my-content>
    </app-picker-panel>
  </div>
</ng-template>
```

```ts
private readonly myPanel = viewChild.required<TemplateRef<unknown>>('myPanel');
private readonly overlayPanel = inject(OverlayPanelService);
private readonly viewContainerRef = inject(ViewContainerRef);
private readonly destroyRef = inject(DestroyRef);
private panelRef?: OverlayPanelRef;

openPanel(): void {
  if (this.panelRef?.open()) return;                 // already open
  this.panelRef = this.overlayPanel.open(this.myPanel(), this.viewContainerRef, {
    destroyRef: this.destroyRef,                      // auto-dispose on destroy
  });
}

closePanel(): void {
  this.panelRef?.close();
  this.panelRef = undefined;
}
```

(Real example: `card-detail-gallery-form` opens its `#uploadPanel` this way.)

## Usage — component mode

```ts
const ref = this.overlayPanel.openComponent(MyEditorComponent, {
  fullWindow: false,
  hasBackdrop: true,
  inputs: { itemId: this.id() },
  outputs: {
    saved: (value) => { this.onSaved(value as SaveResult); ref.close(); },
    cancelled: () => ref.close(),
  },
  destroyRef: this.destroyRef,
});

// The live instance is available if you need it:
// ref.instance.focusFirstField();
```

`inputs` are applied with `ComponentRef.setInput` (so they behave like template
bindings), and `outputs` are subscribed to the component's `output()` signals or
`EventEmitter`s and unsubscribed automatically when the panel closes.

## Styling note (important)

`panelClass` is applied to the overlay, which the CDK renders at `<body>` level —
**outside any component's style scope**. The class must therefore be defined in a
**global** stylesheet. The default `picker-overlay-surface` (and its inner
`picker-overlay-panel`) live in `src/styles/styles.scss`. If you pass a custom
`panelClass`, define it globally too.

## Reuse checklist (template mode)

1. Put the panel content in an `<ng-template #myPanel>`.
2. In the component add: `viewChild.required<TemplateRef<unknown>>('myPanel')`,
   `inject(OverlayPanelService)`, `inject(ViewContainerRef)`, `inject(DestroyRef)`,
   and a `private panelRef?: OverlayPanelRef` field.
3. Open: `this.panelRef = this.overlayPanel.open(this.myPanel(), this.viewContainerRef, { destroyRef: this.destroyRef })`.
4. Close: `this.panelRef?.close()`.
5. For a centred dialog instead of full-window, pass `{ fullWindow: false, hasBackdrop: true }`.
6. Any custom `panelClass` must be defined in a global stylesheet.
