import { Component, input, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';

/**
 * A read-only value shown as a framed, monospace code block with a copy-to-clipboard button at its
 * end — e.g. a file/image URL the user needs to copy. The button briefly flips to a confirmation
 * after a successful copy. Self-contained: it owns no outer margin, so the caller positions it.
 */
@Component({
  selector: 'app-copy-field',
  imports: [MatIcon, MatIconButton, MatTooltip],
  template: `
    <div class="copy-field">
      <code class="copy-field-value">{{ value() }}</code>
      <button mat-icon-button class="copy-field-btn"
              [matTooltip]="copied() ? copiedTooltip() : copyTooltip()"
              (click)="copy()" [attr.aria-label]="ariaLabel()">
        <mat-icon>{{ copied() ? 'check' : 'content_copy' }}</mat-icon>
      </button>
    </div>
  `,
  styles: `
    .copy-field {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 6px 6px 6px 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container);
    }

    .copy-field-value {
      flex: 1 1 auto;
      min-width: 0;            // allow the long value to wrap inside the flex row
      align-self: center;
      font-family: Courier, monospace;
      font-size: 0.8rem;
      line-height: 1.5;
      word-break: break-all;   // wrap instead of overflowing the container
      color: var(--mat-sys-on-surface);
    }

    .copy-field-btn {
      flex: 0 0 auto;
    }
  `,
})
export class CopyField {
  // The text shown in the code block and written to the clipboard.
  value = input.required<string>();
  // Accessible label for the copy button (screen readers).
  ariaLabel = input<string>('Copia');
  // Tooltip shown before copying, and briefly after a successful copy.
  copyTooltip = input<string>('Copia');
  copiedTooltip = input<string>('Copiato');

  // True for a short moment after a copy, to flip the button to a confirmation (check icon).
  protected readonly copied = signal<boolean>(false);

  // Write the value to the clipboard via the async Clipboard API (available on https and on
  // localhost). If it's unavailable or rejects, log and leave the button unchanged.
  protected copy(): void {
    const text = this.value();
    if (!text || !navigator.clipboard) {
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => {
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 1500);
      })
      .catch((error: unknown) => {
        console.error('copy-field::copy', error);
      });
  }
}
