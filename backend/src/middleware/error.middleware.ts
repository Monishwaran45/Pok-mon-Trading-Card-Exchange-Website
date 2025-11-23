import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger'

// Custom error class
export class AppError extends Error {
  statusCode: number
  isOperational: boolean

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true

    Error.captureStackTrace(this, this.constructor)
  }
}

// Error handling middleware
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Default to 500 server error
  let statusCode = 500
  let message = 'Internal Server Error'
  let isOperational = false

  // Check if it's our custom AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message
    isOperational = err.isOperational
  } else if (err.name === 'ValidationError') {
    statusCode = 400
    message = err.message
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401
    message = 'Unauthorized'
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired'
  }

  // Log error with context
  const errorLog = {
    message: err.message,
    statusCode,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userId: (req as any).user?.id,
    timestamp: new Date().toISOString(),
  }

  if (statusCode >= 500) {
    logger.error('Server Error', errorLog)
  } else if (statusCode >= 400) {
    logger.warn('Client Error', errorLog)
  }

  // Send error response
  const response: any = {
    status: 'error',
    message,
  }

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack
  }

  // Include error ID for support in production
  if (process.env.NODE_ENV === 'production' && !isOperational) {
    response.errorId = Date.now().toString(36)
    response.message = 'An unexpected error occurred. Please contact support with error ID: ' + response.errorId
  }

  res.status(statusCode).json(response)
}

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

// 404 handler
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404)
  next(error)
}
