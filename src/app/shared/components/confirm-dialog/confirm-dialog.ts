import { Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';

/** Visual tone: 'danger' = red icon + red (warn) confirm; 'primary' = themed primary. */
export type ConfirmDialogTone = 'danger' | 'primary';

/** Data for {@link ConfirmDialog}. Text/icon/tone all have sensible defaults. */
export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string; // default 'Conferma'
  cancelText?: string; // default 'Annulla'
  icon?: string; // material icon name; default 'warning'
  tone?: ConfirmDialogTone; // default 'danger'
}

/**
 * A small generic confirmation dialog, opened with MatDialog and closed with a boolean
 * (`true` = confirmed, `false`/undefined = cancelled). Styled for a destructive confirm (warn
 * icon + filled warn button). The buttons close via `mat-dialog-close`, so no handler methods are
 * needed; default focus lands on Cancel (the first button), not the destructive action.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatIcon, MatButton],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);

  protected readonly icon = this.data.icon ?? 'warning';
  protected readonly tone: ConfirmDialogTone = this.data.tone ?? 'danger';
  // Confirm button palette + icon colour derived from the tone.
  protected readonly confirmColor = this.tone === 'danger' ? 'warn' : 'primary';
  protected readonly iconColor =
    this.tone === 'danger' ? 'var(--mat-sys-error)' : 'var(--mat-sys-primary)';
}
