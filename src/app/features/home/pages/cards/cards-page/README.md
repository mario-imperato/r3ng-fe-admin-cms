## Readme file from the execution of gen page schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
Gli artefatti relativi alla enti&agrave; di interesse debbono essere creati in anticipo.

```sh
gong-schematics-cli gen store \
      --name Card \
      --schema /Users/marioa.imperato/projects/opem/opem-store/store/_schemas/Card/schema.yml \
      --path-override store/Card      \
      --with-svcs \
      --no-readme
```
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts have been created with the following command

```sh
 gong-schematics-cli gen crud-page-query-items  \
    --name src/app/features/home/pages/cards/cards-page \
    --entity Card \
    --deps types:/src/app/store/cms/card/card#Card,CardDSQueryFilter,CardDSQueryResponse,NewCardDSQueryFilter \
    --deps svc:/src/app/store/cms/card/card.ds#CardDataSource \
    --deps svc:/src/app/store/cms/card/card.endpoint#CardEndpoint \
    --page-def ./cards-page-definition.yml
```

and output written in `src/app/features/home/pages/cards/cards-page`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->



