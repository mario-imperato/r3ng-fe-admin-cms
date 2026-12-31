import {
  Component,
  computed,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  input,
  OnInit,
  Output,
  resource,
  signal,
  effect,
  model,
} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../../shared/components/api-message/api-message.component";
import * as app_globals from "../../../../../../../app.globals";
import * as string_helpers from "../../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./cards-page-query-by-form.model";

import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../../store/system/key-value";
*/
import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {MatSlideToggle} from "@angular/material/slide-toggle";
import { CardDSQueryFilter } from '../../../../../../../store/cms/card';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatCheckbox } from '@angular/material/checkbox';
import { ElementRef, ViewChild } from '@angular/core';
import { fromEvent, Subscription, timer } from 'rxjs';
import { debounce, distinctUntilChanged, map, tap } from 'rxjs/operators';
import * as key_value_store from '../../../../../../../store/system/key-value';
import { CacheKVPService } from '../../../../../../../store/system/key-value-cache';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-cards-page-query-by-form',
  standalone: true,
  imports: [
    CommonModule,
    ApiMessageComponent,

    // @tpm-schematics:start-region("component-import-section-region")
    // TODO: Uncomment and add
    FormField,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatSelect,
    MatOption,
    MatCheckbox,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './cards-page-query-by-form.html',
  styleUrls: ['./cards-page-query-by-form.scss'],
})
export class CardsPageQueryByForm implements OnInit {
  // @tpm-schematics:start-region("class-body-head-section-region")
  // Live-search plumbing for the ssearch field (wired in ngAfterViewInit): a ref to the input
  // element and the debounced input subscription. We listen to the native 'input' event (not
  // 'keyup') so EVERY edit is caught — typing, paste, cut, select-and-delete, the clear button —
  // not only key releases.
  @ViewChild('ssearchInput') private ssearchInput!: ElementRef<HTMLInputElement>;
  private inputSubscription?: Subscription;
  // Guard so the form is seeded from the incoming queryFilter only once (initial load / bookmark);
  // see the seeding effect in the constructor.
  #filterSeeded = false;
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };
  queryFilter = model<CardDSQueryFilter>();
  @Output() queryFormSelected = new EventEmitter<CardDSQueryFilter>();

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly cardsPageQueryByFormModel =
    signal<form_definition.CardsPageQueryByFormFormData>(
      form_definition.CardsPageQueryByFormFormDataInitialState,
    );
  protected readonly cardsPageQueryByForm = form(
    this.cardsPageQueryByFormModel,
    form_definition.CardsPageQueryByFormFormSchema,
  );

  // If this form is shown in a detail page with a secondary action bar (sub-bar), the page relays
  // each sub-bar click here. To use it: uncomment this input and the effect in the constructor,
  // add `effect` to the @angular/core import, and import SubBarCommand (see import region).
  // Child forms have no sub-bar, so they don't need this.
  // command = input<SubBarCommand | null>(null);

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {
    // @tpm-schematics:start-region("constructor-region")
    // Seed the form fields from the incoming queryFilter the first time the parent provides one
    // (the page turns the URL query params into a filter, so this covers a bookmarked/pasted URL).
    // We set the form model PROGRAMMATICALLY, which does not fire the (change)/(selectionChange)/
    // keyup handlers, so initialization never re-emits queryFormSelected and never re-triggers the
    // search. Seeding only once means later query round-trips (the form's own emits, paging) can't
    // overwrite what the user is currently typing.
    effect(() => {
      const f = this.queryFilter();
      if (this.#filterSeeded || !f) {
        return;
      }
      this.#filterSeeded = true;
      this.cardsPageQueryByFormModel.set({
        profile: f.profile ?? '',
        with_link_card: f.with_link_card ?? false,
        with_domain_cards: f.with_domain_cards ?? false,
        ssearch: f.ssearch ?? '',
      });
    });
    // @tpm-schematics:end-region("constructor-region")
  }

  ngOnInit(): void {
    // @tpm-schematics:start-region("ng-on-init-section-region")
    const formBean = undefined;
    // @tpm-schematics:end-region("ng-on-init-section-region")
  }

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // Emit the current filter (ssearch + profile + with_link_card) to the parent. Shared by every
  // field handler so they all push the same snapshot; not specific to any one field.
  onSearchChange() {
    this.queryFormSelected.emit({
      ssearch: this.cardsPageQueryByForm().value().ssearch,
      profile: this.cardsPageQueryByForm().value().profile,
      with_link_card: this.cardsPageQueryByForm().value().with_link_card,
      with_domain_cards: this.cardsPageQueryByForm().value().with_domain_cards,
    });
  }
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // The profile select and the with_link_card checkbox call onSearchChange() directly from the
  // template; the ssearch field emits it (debounced) via the input subscription in ngAfterViewInit.
  // @tpm-schematics:start-region("form-field-profile-region")
  // @tpm-schematics:end-region("form-field-profile-region")

  // @tpm-schematics:start-region("form-field-with-link-card-region")
  // @tpm-schematics:end-region("form-field-with-link-card-region")

  // @tpm-schematics:start-region("form-field-ssearch-region")
  // @tpm-schematics:end-region("form-field-ssearch-region")

  /*
   * form methods ----------------------------------------------------------
   */

  onSubmitAction(evt: any): void {
    evt.preventDefault();
    this.doSubmit();
  }

  onClearAction(): void {
    this.onResetAction();
  }

  onResetAction(): void {
    this.cardsPageQueryByFormModel.set(form_definition.CardsPageQueryByFormFormDataInitialState);
    this.cardsPageQueryByForm().reset(form_definition.CardsPageQueryByFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'cards-page-query-by-form::do-submit';
    const jf = JSON.stringify(this.cardsPageQueryByForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")
    /* Sample Snippet
    const u = string_helpers.format(
            Name_Of_The_EndpointConfig.post,
            this.baseHrefInfo.domain, this.baseHrefInfo.site, this.baseHrefInfo.siteScope, this.baseHrefInfo.language, // this.entity()._id, ...
    );

    form_helpers.submitForm(
        this.http,
        "POST",
        u,
        this.cardsPageQueryByForm,
        {
          onResponse: (response: form_helpers.FormResponse, f?:FieldTree<form_definition.CardsPageQueryByFormFormData>) : WithFieldTree<ValidationError>[] | undefined => {
            if (response.status == 200) {
              this.componentAppStatus.status = 'success';
              this.componentAppStatus.description = dictionary.GetMessageFor(200)
              this.onResetAction()
            } else {
              this.componentAppStatus.status = 'none';
              return form_definition.mapFieldErrors2FieldTree(response,f)
            }

            return undefined
          },
          onHttpError: (error: HttpErrorResponse) : void => {
            this.componentAppStatus.status = 'error';
            this.componentAppStatus.description = dictionary.GetMessageFor(error.status)
          },

        },
        this.destroyRef)

    */
    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  selectStaticLUT(ctrlName: string): form_definition.FieldDefinitionSelectOption[] {
    for (var fdef of form_definition.CardsPageQueryByFormFieldOptions) {
      if (fdef.field == ctrlName) {
        return fdef.selectOptions || [];
      }
    }

    return [];
  }


  selectKVLUT(pkgName :string) : key_value_store.KeyValue[] {
    const kvp = this.kvCache.getPackage(pkgName)
    if (kvp) {
      return kvp.properties
    }

    return []
  }


  protected formError(fieldState: FieldState<string, string>): string[] {
    return form_helpers.formError(fieldState);
  }

  protected formDateError(fieldState: FieldState<Date, string>): string[] {
    return form_helpers.formDateError(fieldState);
  }

  // @tpm-schematics:start-region("class-body-tail-section-region")
  // Live search on the ssearch input: emit the filter as the user edits the field. Listens to the
  // native 'input' event so every edit kind fires it (type/paste/cut/delete/clear), and only emits
  // when the term actually changed. The debounce is dynamic: a cleared field searches immediately
  // (timer(0)) so clearing feels responsive, while typing waits 400ms to limit query volume.
  // Programmatic seeding sets the model without dispatching a DOM 'input' event, so it never
  // triggers this.
  ngAfterViewInit(): void {
    this.inputSubscription = fromEvent(this.ssearchInput.nativeElement, 'input')
      .pipe(
        map(() => this.cardsPageQueryByForm().value().ssearch),
        debounce((term) => timer(term ? 400 : 0)),
        distinctUntilChanged(),
        tap(() => this.onSearchChange()),
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.inputSubscription?.unsubscribe();
  }
  // @tpm-schematics:end-region("class-body-tail-section-region")
}
