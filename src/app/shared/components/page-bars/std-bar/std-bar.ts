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
  // 'header' = the detail-page sub-header tabs (default); 'sub' = the full-width #f0f0f0
  // secondary action bar rendered under the header; 'float' = a vertical stack of card
  // buttons for use as a floating menu (the consumer positions it). In 'float' every
  // action is clickable and the current one (status 'not-active') is highlighted.
  variant = input<'header' | 'sub' | 'float'>('header');
  command = output<string>();

  exec(cmd: string): any {
    this.command.emit(cmd);
  }
}
