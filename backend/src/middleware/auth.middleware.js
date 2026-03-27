const logger = require('../utils/logger');

/**
 * Token-based authentication middleware
 * Validates the API token from the Authorization header
 */
class AuthMiddleware {
  /**
   * Middleware to authenticate API requests using token-based auth
   * Expected header format: Authorization: Bearer <token>
   */
  authenticate(req, res, next) {
    try {
      console.log('[AUTH MIDDLEWARE] Processing authentication request');
      console.log('[AUTH MIDDLEWARE] Method:', req.method);
      console.log('[AUTH MIDDLEWARE] URL:', req.url);
      console.log('[AUTH MIDDLEWARE] Path:', req.path);

      const authHeader = req.headers.authorization;
      console.log('[AUTH MIDDLEWARE] Authorization header:', authHeader ? 'Bearer [PRESENT]' : 'NONE');

      // Check if Authorization header exists
      if (!authHeader) {
        logger.warn('Authentication failed: No authorization header provided');
        return res.status(401).json({
          success: false,
          error: 'Authentication required',
          message: 'Please provide an authorization token in the format: Authorization: Bearer <token>'
        });
      }

      // Check if it's a Bearer token
      if (!authHeader.startsWith('Bearer ')) {
        logger.warn('Authentication failed: Invalid authorization format');
        return res.status(401).json({
          success: false,
          error: 'Invalid authorization format',
          message: 'Authorization header must use Bearer token format: Authorization: Bearer <token>'
        });
      }

      // Extract token
      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      // Validate token
      const validToken = process.env.API_TOKEN || 'default-api-token-change-in-production';

      if (token !== validToken) {
        logger.warn('Authentication failed: Invalid token provided');
        return res.status(403).json({
          success: false,
          error: 'Invalid token',
          message: 'The provided authentication token is invalid or has expired'
        });
      }

      // Token is valid, proceed to next middleware
      logger.debug('Authentication successful');
      next();
    } catch (error) {
      logger.error('Authentication error:', error);
      return res.status(500).json({
        success: false,
        error: 'Authentication error',
        message: 'An error occurred during authentication'
      });
    }
  }

  /**
   * Optional authentication - allows access but logs authentication status
   * Useful for endpoints that work both with and without authentication
   */
  optionalAuth(req, res, next) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        req.authenticated = false;
        return next();
      }

      if (!authHeader.startsWith('Bearer ')) {
        req.authenticated = false;
        return next();
      }

      const token = authHeader.substring(7);
      const validToken = process.env.API_TOKEN || 'default-api-token-change-in-production';

      if (token === validToken) {
        req.authenticated = true;
        logger.debug('Optional auth: Token validated');
      } else {
        req.authenticated = false;
        logger.debug('Optional auth: Invalid token');
      }

      next();
    } catch (error) {
      logger.error('Optional auth error:', error);
      req.authenticated = false;
      next();
    }
  }
}

module.exports = new AuthMiddleware();
