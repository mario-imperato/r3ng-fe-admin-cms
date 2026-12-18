// The server's response to a file upload, as consumed by the uploader components
// (`file-upload`, `image-crop-upload`). This is intentionally a plain, self-contained
// shape: it decouples the reusable uploaders from the generated persistence model in
// `store/` (previously `store/commons/file-ref.ts::FileRef`). The fields mirror that
// model 1:1, so a feature page can assign an `UploadResponse` straight into its own
// store `FileRef` (structural typing) without a mapping step.
export interface UploadResponse {
  caption: string
  info: string
  ct: string
  wd: number
  ht: number
  url: string
  role: string
  file_set_id: string
  num_variants: number
}
