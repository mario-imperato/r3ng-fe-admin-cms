## Readme file from the execution of gen page schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
Gli artefatti relativi alla enti&agrave; di interesse debbono essere creati in anticipo.

```sh
gong-schematics-cli gen store \
      --name Page \
      --schema /Users/marioa.imperato/projects/opem/opem-store/store/_schemas/Page/schema.yml \
      --path-override store/Page      \
      --with-svcs \
      --no-readme
```
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts have been created with the following command

```sh
 gong-schematics-cli gen crud-page-query-items  \
    --name src/app/features/home/pages/pages/pages-page \
    --entity Page \
    --deps types:/src/app/store/cms/page#Page,PageDSQueryFilter,PageDSQueryResponse,NewPageDSQueryFilter \
    --deps svc:/src/app/store/cms/page.ds#PageDataSource \
    --deps svc:/src/app/store/cms/page.endpoint#PageEndpoint \
    --page-def ./pages-page-definition.yml
```

and output written in `src/app/features/home/pages/pages/pages-page`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->



