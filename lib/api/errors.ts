import { isAxiosError } from "axios";

interface ApiErrorData {
  error?: string;
  response?: { message?: string };
}

export const getErrorMessage = (error: unknown): string => {
  if (isAxiosError<ApiErrorData>(error)) {
    return (
      error.response?.data?.response?.message ??
      error.response?.data?.error ??
      error.message
    );
  }
  return "Something went wrong";
};
