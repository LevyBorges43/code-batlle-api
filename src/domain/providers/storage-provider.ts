export interface UploadFileDTO {
  file: Buffer
  fileName: string
  mimeType: string
  folder?: string
  publicId?: string
}

export interface UploadFileResponse {
  url: string
  publicId: string
}

export interface IStorageProvider {
  upload(data: UploadFileDTO): Promise<UploadFileResponse>
  delete(publicId: string): Promise<void>
}
