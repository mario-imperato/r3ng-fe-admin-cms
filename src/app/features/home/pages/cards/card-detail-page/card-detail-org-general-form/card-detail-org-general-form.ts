import { Component, DestroyRef, inject, input, OnInit, output, signal } from '@angular/core';
import { HttpErrorResponse, HttpClient } from '@angular/common/http';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import {
  FieldState,
  FieldTree,
  form,
  FormField,
  ValidationError,
  WithFieldTree,
} from '@angular/forms/signals';

import { ApiMessageComponent } from '../../../../../../shared/components/api-message/api-message.component';
import { Card, CardEndpointConfig } from '../../../../../../store/cms/card';

import * as app_globals from '../../../../../../app.globals';
import * as string_helpers from '../../../../../../shared/helpers/string.helpers';
import * as form_helpers from '../../../../../../shared/helpers/form.helpers';

import * as dictionary from './card-detail-org-general-form.dictionary';
import * as form_definition from './card-detail-org-general-form.model';

// @tpm-schematics:start-region("import-section-region")
// @tpm-schematics:end-region("import-section-region")

// Edits the general (scalar) part of card.org_info: name, info, copyright, pennant.
// Same shape and save flow as the card's info-generali form. The two OrgInfo
// sub-arrays (points_of_interest, contacts) have their own table forms.
@Component({
  selector: 'app-card-detail-org-general-form',
  imports: [
    ApiMessageComponent,
    MatButton,
    FormField,
    MatFormField,
    MatLabel,
    MatError,
    MatHint,
    MatInput,
    // @tpm-schematics:start-region("component-import-section-region")
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './card-detail-org-general-form.html',
  styleUrl: './card-detail-org-general-form.scss',
})
export class CardDetailOrgGeneralForm implements OnInit {
  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  private readonly baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  protected readonly orgGeneralFormModel = signal<form_definition.CardDetailOrgGeneralFormFormData>(
    form_definition.CardDetailOrgGeneralFormFormDataInitialState,
  );
  protected readonly orgGeneralForm = form(
    this.orgGeneralFormModel,
    form_definition.CardDetailOrgGeneralFormFormSchema,
  );

  // The card to edit, passed by card-detail-page (same pattern as the sibling forms).
  entity = input.required<Card>();
  // Emitted on a successful save so card-detail-page reloads the card.
  entityModified = output<boolean>();

  ngOnInit(): void {
    this.initForm(this.entity());
  }

  // @tpm-schematics:start-region("init-form-region")
  private initForm(bean: Card): void {
    // org_info may be absent on a card that was never given organization data.
    const org = bean.org_info;
    this.orgGeneralForm.name().value.set(org?.name ?? '');
    this.orgGeneralForm.info().value.set(org?.info ?? '');
    this.orgGeneralForm.copyright().value.set(org?.copyright ?? '');
    this.orgGeneralForm.pennant().value.set(org?.pennant ?? '');
  }
  // @tpm-schematics:end-region("init-form-region")

  onSubmitAction(evt: Event): void {
    evt.preventDefault();
    this.doSubmit();
  }

  private doSubmit(): void {
    // @tpm-schematics:start-region("form-section-do-submit-region")
    const u = string_helpers.format(
      CardEndpointConfig.putCardOrgInfo,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
      this.entity()._bid,
    );

    form_helpers.submitForm(
      this.http,
      'PUT',
      u,
      this.orgGeneralForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.CardDetailOrgGeneralFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            this.entityModified.emit(true);
          } else {
            this.componentAppStatus.status = 'none';
            return form_definition.mapFieldErrors2FieldTree(response, f);
          }

          return undefined;
        },
        onHttpError: (error: HttpErrorResponse): void => {
          this.componentAppStatus.status = 'error';
          this.componentAppStatus.description = dictionary.GetMessageFor(error.status);
        },
      },
      this.destroyRef,
    );
    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  protected formError<T>(fieldState: FieldState<T, string>): string[] {
    return form_helpers.formError(fieldState as FieldState<string, string>);
  }

  // @tpm-schematics:start-region("class-body-tail-section-region")
  // @tpm-schematics:end-region("class-body-tail-section-region")
}
