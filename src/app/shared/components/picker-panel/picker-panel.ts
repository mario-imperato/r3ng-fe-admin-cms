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

  onClose() {
    this.onPickerClose.emit(undefined);
  }
}
