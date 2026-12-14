## Readme file from the execution of crud new schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts have been created with the following command

```sh
 gong-schematics-cli gen crud-page-item-detail  \
      --name src/app/features/home/pages/users/user-detail-page \
      --entity User  \
      --deps types:/src/app/store/user/user#User,UserEndPointConfig
      --page-def ./user-detail-page-definition.yml
```

and output written in `src/app/features/home/pages/users/user-detail-page`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->



