export type AppErrorCode =
  | "VALIDATION"
  | "AUTHENTICATION"
  | "AUTHORIZATION"
  | "NOT_FOUND"
  | "CONFLICT"
  | "STORAGE";

export class AppError extends Error {
  constructor(
    public readonly code: AppErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super("VALIDATION", message);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = "Sesi tidak valid. Silakan masuk kembali.") {
    super("AUTHENTICATION", message);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = "Anda tidak memiliki izin untuk mengakses fitur ini.") {
    super("AUTHORIZATION", message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Data tidak ditemukan.") {
    super("NOT_FOUND", message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super("CONFLICT", message);
  }
}

export class StorageError extends AppError {
  constructor(message: string) {
    super("STORAGE", message);
  }
}

export function getUserSafeErrorMessage(error: unknown) {
  if (error instanceof AppError) {
    return error.message;
  }

  return "Terjadi kesalahan. Silakan coba lagi.";
}
