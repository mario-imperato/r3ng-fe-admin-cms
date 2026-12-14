## Readme file from the execution of gen form schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts have been created with the following command

```sh
gong-schematics-cli gen form  \
    --name src/app/features/home/pages/users/my-profile-page/my-profile-general-form \
    --entity User \
    --deps types:/src/app/store/system/user#User,UserEndpointConfig \
    --form-def ./my-profile-general-form-definition.yml
```

and output written in `src/app/features/home/pages/users/my-profile-page/my-profile-general-form`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->



