/**
 * Normalized API error. Every adapter (mock today, real tomorrow) must
 * throw this shape so UI error handling never needs to know which
 * implementation is behind it.
 */

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'SERVER_ERROR'
  | 'UNKNOWN';

export interface ApiFieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fieldErrors?: ApiFieldError[];

  constructor(params: {
    code: ApiErrorCode;
    status: number;
    message: string;
    fieldErrors?: ApiFieldError[];
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.code = params.code;
    this.status = params.status;
    this.fieldErrors = params.fieldErrors;
  }

  static notFound(resource: string) {
    return new ApiError({
      code: 'NOT_FOUND',
      status: 404,
      message: `${resource} not found`,
    });
  }

  static validation(fieldErrors: ApiFieldError[]) {
    return new ApiError({
      code: 'VALIDATION_ERROR',
      status: 422,
      message: 'Validation failed',
      fieldErrors,
    });
  }

  static conflict(message: string) {
    return new ApiError({ code: 'CONFLICT', status: 409, message });
  }

  static forbidden(message = "You don't have permission to do this.") {
    return new ApiError({ code: 'FORBIDDEN', status: 403, message });
  }

  static unauthorized(message = 'Session expired. Sign in again.') {
    return new ApiError({ code: 'UNAUTHORIZED', status: 401, message });
  }

  static server(message = 'Something went wrong on our end.') {
    return new ApiError({ code: 'SERVER_ERROR', status: 500, message });
  }
}
