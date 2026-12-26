// `key` is what the page translates; nothing about the inside of the server goes out.
export class ApiError extends Error {
  constructor(status, key) {
    super(key);
    this.status = status;
    this.key = key;
  }
}
