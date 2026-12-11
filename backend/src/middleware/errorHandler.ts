import { Request, Response, NextFunction } from 'express'

// Custom error classes
export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthenticationError'
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'NotFoundError'
  }
}

// Error handler middleware
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  // Log error with context
  console.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: (req as any).userId,
  })

  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'Invalid JSON request body' })

  // Send appropriate response based on error type
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message })
  }

  if (err instanceof AuthenticationError) {
    return res.status(401).json({ error: 'Authentication failed' })
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: 'Resource not found' })
  }

  // Don't expose internal errors to client
  return res.status(500).json({ error: 'Internal server error' })
}
