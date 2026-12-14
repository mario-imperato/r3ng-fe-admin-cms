## Readme file from the execution of gen page schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts have been created with the following command

```sh
 gong-schematics-cli gen crud-page-item-detail  \
    --name src/app/features/home/pages/users/my-profile-page \
    --entity User \
    --deps types:/src/app/store/system/user#User,UserEndpointConfig \
    --page-def ./my-profile-page-definition.yml
```

and output written in `src/app/features/home/pages/users/my-profile-page`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->



