import {
  Component,
  input,
  ChangeDetectionStrategy,
  output,
} from '@angular/core';
import {MatIcon} from "@angular/material/icon";
import {MatTooltip} from "@angular/material/tooltip";
import {PageBarAction} from "../page-bar-action";

@Component({
  selector: 'app-std-bar',
  imports: [MatIcon, MatTooltip],
  templateUrl: './std-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './std-bar.scss',
})
export class StdBar {
  actions = input<PageBarAction[]>([]);
  command = output<string>();

  exec(cmd: string): any {
    this.command.emit(cmd);
  }
}
