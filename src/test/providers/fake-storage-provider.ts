import type {
  IStorageProvider,
  UploadFileDTO,
  UploadFileResponse,
} from '../../domain/providers/storage-provider'

export interface StoredFile extends UploadFileDTO {
  url: string
  publicId: string
}

export class FakeStorageProvider implements IStorageProvider {
  public uploadedFiles: StoredFile[] = []
  public deletedPublicIds: string[] = []

  async upload(data: UploadFileDTO): Promise<UploadFileResponse> {
    const publicId =
      data.folder && data.publicId
        ? `${data.folder}/${data.publicId}`
        : data.publicId ?? `${data.folder ?? 'uploads'}/${data.fileName}`

    const url = `https://storage.fake.local/${publicId}`

    this.uploadedFiles.push({
      ...data,
      publicId,
      url,
    })

    return {
      url,
      publicId,
    }
  }

  async delete(publicId: string): Promise<void> {
    this.deletedPublicIds.push(publicId)
    this.uploadedFiles = this.uploadedFiles.filter(
      (file) => file.publicId !== publicId,
    )
  }
}
