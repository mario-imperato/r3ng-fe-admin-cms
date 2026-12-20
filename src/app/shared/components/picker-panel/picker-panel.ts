import {Component, EventEmitter, input, Output, ChangeDetectionStrategy} from '@angular/core';
import {MatIcon} from "@angular/material/icon";
import {MatTooltip} from "@angular/material/tooltip";

@Component({
  selector: 'app-picker-panel',
    imports: [
        MatIcon,
        MatTooltip
    ],
  templateUrl: './picker-panel.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './picker-panel.scss',
})
export class PickerPanel {
  @Output() onPickerClose = new EventEmitter();

  title = input<string>('Picker');
  summary = input<string>('');
  shadowed = input<boolean>(false);
  titleClass = input<string>("");
  // Whether the projected content area gets the default 16px padding. Default true keeps the
  // panel self-padding for generic callers; set false when the content owns its own spacing
  // (e.g. a full-bleed canvas or a viewer that pads itself).
  bodyPadded = input<boolean>(true);

  onClose() {
    this.onPickerClose.emit(undefined);
  }
}
