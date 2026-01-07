export class ResponseData<T> {
  data: T | T[];
  message: string;
  statusCode: number;

  constructor(data: T | T[], message: string, statusCode: number) {
    this.data = data;
    this.message = message;
    this.statusCode = statusCode;
  }
}
