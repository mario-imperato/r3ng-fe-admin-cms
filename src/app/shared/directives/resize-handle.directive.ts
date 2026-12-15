import {
  Directive,
  DOCUMENT,
  inject,
  input,
  OnInit,
  Renderer2,
  RendererStyleFlags2,
  signal,
} from '@angular/core';

/**
 * Drag-to-resize handle.
 *
 * On a vertical pointer drag — or Arrow Up / Arrow Down when the handle is
 * focused — it writes a pixel height into a CSS custom property on a target
 * element. A stylesheet rule then consumes that property, e.g.
 * `height: var(--editor-content-height)`.
 *
 * It exists because ngx-editor is ProseMirror-based: native CSS `resize` on its
 * contenteditable is reverted by ProseMirror's mutation observer, so the height
 * has to be driven from JS and applied to a container the editor does not manage.
 * The directive is editor-agnostic — it just moves a CSS variable.
 *
 * Usage:
 *   <div class="editor-box" #box>
 *     ...editor...
 *     <div class="editor-resize-handle"
 *          appResizeHandle
 *          [appResizeHandleFor]="box"
 *          appResizeHandleLabel="Ridimensiona l'editor"></div>
 *   </div>
 */
@Directive({
  selector: '[appResizeHandle]',
  host: {
    role: 'separator',
    'aria-orientation': 'horizontal',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuenow]': 'height()',
    '[attr.aria-valuemin]': 'min()',
    '[attr.aria-valuemax]': 'max()',
    // Prevent the browser from scrolling the page while dragging on touch.
    '[style.touch-action]': '"none"',
    '(pointerdown)': 'onPointerDown($event)',
    '(keydown.arrowup)': 'onKey(-1, $event)',
    '(keydown.arrowdown)': 'onKey(1, $event)',
  },
})
export class ResizeHandleDirective implements OnInit {
  /** Element whose height the handle controls (via the CSS custom property). */
  readonly target = input.required<HTMLElement>({ alias: 'appResizeHandleFor' });
  /** CSS custom property that receives the pixel height. */
  readonly cssVar = input('--editor-content-height', {
    alias: 'appResizeHandleVar',
  });
  /** Minimum height in px. */
  readonly min = input(100, { alias: 'appResizeHandleMin' });
  /** Maximum height in px. */
  readonly max = input(2000, { alias: 'appResizeHandleMax' });
  /** Starting height in px. */
  readonly initial = input(200, { alias: 'appResizeHandleInitial' });
  /** Pixels changed per Arrow key press. */
  readonly step = input(24, { alias: 'appResizeHandleStep' });
  /** Accessible label for the separator. */
  readonly label = input('Resize', { alias: 'appResizeHandleLabel' });

  protected readonly height = signal(0);

  readonly #document = inject(DOCUMENT);
  readonly #renderer = inject(Renderer2);

  ngOnInit(): void {
    this.#setHeight(this.initial());
  }

  protected onPointerDown(event: PointerEvent): void {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = this.height();
    const doc = this.#document;

    const onMove = (e: PointerEvent) =>
      this.#setHeight(startHeight + (e.clientY - startY));
    const onUp = () => {
      doc.removeEventListener('pointermove', onMove);
      doc.removeEventListener('pointerup', onUp);
      doc.body.style.removeProperty('user-select');
    };

    doc.addEventListener('pointermove', onMove);
    doc.addEventListener('pointerup', onUp);
    // Avoid selecting page text while dragging.
    doc.body.style.userSelect = 'none';
  }

  protected onKey(direction: 1 | -1, event: Event): void {
    event.preventDefault();
    this.#setHeight(this.height() + direction * this.step());
  }

  #setHeight(px: number): void {
    const clamped = Math.min(this.max(), Math.max(this.min(), Math.round(px)));
    this.height.set(clamped);
    this.#renderer.setStyle(
      this.target(),
      this.cssVar(),
      `${clamped}px`,
      RendererStyleFlags2.DashCase,
    );
  }
}
