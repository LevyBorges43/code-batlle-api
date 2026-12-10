export class InvalidFileError extends Error {
  constructor(message = 'Invalid file.') {
    super(message)
  }
}
