// Custom error class so we can attach HTTP status codes to errors
// Usage: throw new ApiError(404, 'Project not found')
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Flag to distinguish our errors from unexpected crashes
  }
}

export default ApiError;
