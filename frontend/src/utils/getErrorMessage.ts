import axios from 'axios';
import type { ErrorResponse } from '../types/auth';

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    if (!error.response) {
      return 'Unable to connect to the server.';
    }

    const data = error.response.data;

    if (data?.errors) {
      const messages = Object.values(data.errors);
      if (messages.length > 0) {
        return messages.join(', ');
      }
    }

    return data?.message || 'Request failed.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong.';
}
