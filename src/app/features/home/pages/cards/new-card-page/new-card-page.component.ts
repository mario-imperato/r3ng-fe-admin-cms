import {Component, computed, signal} from '@angular/core';
import { NewCardFormComponent } from './new-card-form/new-card-form.component';
// @tpm-schematics:start-region("app-form-page-component-file-imports")
// import {PageBarAction} from "../../../../../shared/components/page-bars/page-bar-action";
// import {StdBar} from "../../../../../shared/components/page-bars/std-bar/std-bar";
// @tpm-schematics:end-region("app-form-page-component-file-imports")

@Component({
  selector: 'app-new-card-page',
  imports: [
    NewCardFormComponent,
    // @tpm-schematics:start-region("app-form-page-component-imports")
    // StdBar,
    // @tpm-schematics:end-region("app-form-page-component-imports")
  ],
  templateUrl: './new-card-page.component.html',
  styleUrls: ['./new-card-page.component.scss'],
})
export class NewCardPageComponent {
  // @tpm-schematics:start-region("app-page-component-app-bar")
  /* This section is generally not used in new item pages. Reported here as a snippet to use in case. */
  /*
  formDisplayed = signal("general-detail")
  #pageActions : PageBarAction[] = [
    { "icon": "info_outline", "label": "info generali", "command": "general-detail", status: "active" },
  ]

  appBarActions = computed(():PageBarAction[] => {
    let as : PageBarAction[] = []
    for (const a of this.#pageActions) {

      if (a.command == this.formDisplayed()) {
        as.push({...a, status: "active"})
      } else {
        as.push({...a, status: "not-active"})
      }
    }

    return as
  });

  command(cmd : string) {
    this.formDisplayed.set(cmd)
  }
  */
  // @tpm-schematics:end-region("app-page-component-app-bar")
}
