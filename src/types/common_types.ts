export interface ApiResponse<T> {
  statusCode: number;
  isSuccess: boolean;
  message: string | null;
  errorMessages: string[];
  result: T;
}
