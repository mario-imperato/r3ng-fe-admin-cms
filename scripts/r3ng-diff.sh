#!/usr/bin/env bash

tpm-differ diff-folder --cfg-file r3ng-diff-cfg-shared-folder.yml --master cms --out ./r3ng-shared-folder-diff.md --with-copy-script --with-patch-detail
tpm-differ diff-folder --cfg-file r3ng-diff-cfg-styles-folder.yml --master cms --out ./r3ng-styles-folder-diff.md --with-copy-script --with-patch-detail
tpm-differ diff-folder --cfg-file r3ng-diff-cfg-store-folder.yml --master cms --out ./r3ng-store-folder-diff.md --with-copy-script --with-patch-detail

tpm-differ diff-folder --cfg-file cobsense-diff-cfg-shared-folder.yml --master cms --out ./cobsense-shared-folder-diff.md --with-copy-script --with-patch-detail
tpm-differ diff-folder --cfg-file cobsense-diff-cfg-styles-folder.yml --master cms --out ./cobsense-styles-folder-diff.md --with-copy-script --with-patch-detail
