import { Request, Response, NextFunction } from 'express'

// Request logging middleware
export function logger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now()

  // Log when response finishes
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    })
  })

  next()
}
