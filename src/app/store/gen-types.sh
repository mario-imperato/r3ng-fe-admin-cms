#!/bin/sh

## commons
gong-schematics-cli gen store \
      --name App \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name BidTextPair \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name BucketKeyPair \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name CodeTextPair \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name Contact \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name FileInfo \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name FileRef \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name NameValuePair \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name OrgInfo \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name Poi \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name Href \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name SysInfo \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

gong-schematics-cli gen store \
      --name UserRole \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/commons/schema.yml \
      --no-readme

## system
gong-schematics-cli gen store \
      --name domain \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/system/schema.yml \
      --path-override store/system \
      --no-readme

gong-schematics-cli gen store \
      --name site \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/system/schema.yml \
      --path-override store/system \
      --no-readme

gong-schematics-cli gen store \
      --name user \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/system/schema.yml \
      --path-override store/system \
      --no-readme

gong-schematics-cli gen store \
      --name session \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/system/schema.yml \
      --path-override store/system \
      --no-readme

gong-schematics-cli gen store \
      --name keyValue \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/system/schema.yml \
      --path-override store/system \
      --no-readme

gong-schematics-cli gen store \
      --name keyValuePackage \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/system/schema.yml \
      --path-override store/system \
      --no-readme


## cms

## Card related
gong-schematics-cli gen store \
      --name card \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/cms/schema.yml \
      --path-override store/cms \
      --no-readme \
      --with-svcs

gong-schematics-cli gen store \
      --name content \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/cms_commons/schema.yml \
      --path-override store/cms \
      --no-readme

gong-schematics-cli gen store \
      --name page \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/cms/schema.yml \
      --path-override store/cms \
      --no-readme \
      --with-svcs

## FileSet
gong-schematics-cli gen store \
      --name fileSet \
      --schema /Users/marioa.imperato/projects/regattacubed/r3ng/r3ng-store/store/_schemas/cms/schema.yml \
      --path-override store/cms \
      --no-readme \
      --with-svcs



