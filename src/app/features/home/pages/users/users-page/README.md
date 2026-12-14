## Readme file from the execution of gen page schematics

<!-- @tpm-schematics:start-region("top-file-section") -->
Gli artefatti relativi alla enti&agrave; di interesse debbono essere creati in anticipo.

```sh
gong-schematics-cli gen store \
      --name User \
      --schema /Users/marioa.imperato/projects/opem/opem-store/store/_schemas/User/schema.yml \
      --path-override store/User      \
      --with-svcs \
      --no-readme
```
<!-- @tpm-schematics:end-region("top-file-section") -->

The artifacts should been created with the following command

```sh
 gong-schematics-cli gen crud-page-query-items  \
    --name src/app/features/home/pages/users/users-page \
    --entity User \
    --deps types:/src/app/store/user/user#User,UserDSQueryFilter,UserDSQueryResponse,NewUserDSQueryFilter \
    --deps svc:/src/app/store/user/user.ds#UserDataSource \
    --deps svc:/src/app/store/user/user.endpoint#UserEndpoint \
    --page-def ./users-page-definition.yml
```

and output written in `src/app/src/app/features/home/pages/users/users-page`

<!-- @tpm-schematics:start-region("bottom-file-section") -->
<!-- @tpm-schematics:end-region("bottom-file-section") -->
