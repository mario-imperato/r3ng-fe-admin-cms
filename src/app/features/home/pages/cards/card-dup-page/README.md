## Readme file from the execution of gen page schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts have been created with the following command

```sh
 gong-schematics-cli gen crud-page-item-detail  \
    --name src/app/features/home/pages/cards/card-dup-page \
    --entity Card \
    --deps types:/src/app/store/card/card#Card,CardEndPointConfig \
    --page-def ./card-dup-page-definition.yml
```

and output written in `src/app/features/home/pages/cards/card-dup-page`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->



