import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';

type ErrorResponseBody = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
};

function isErrorResponseBody(value: unknown): value is ErrorResponseBody {
  return typeof value === 'object' && value !== null;
}

function reasonPhrase(statusCode: number): string {
  const statusName = HttpStatus[statusCode];
  if (typeof statusName !== 'string') {
    return 'Error';
  }

  return statusName
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const statusCode =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;

    const body = isErrorResponseBody(exceptionResponse) ? exceptionResponse : {};
    const message =
      body.message ??
      (typeof exceptionResponse === 'string' ? exceptionResponse : 'Internal server error');

    response.status(statusCode).json({
      statusCode,
      message,
      error: body.error ?? reasonPhrase(statusCode),
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
