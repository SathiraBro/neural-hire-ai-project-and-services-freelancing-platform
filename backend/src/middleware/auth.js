const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pusl2019_ai_freelance_super_secret_key_2026';

/**
 * Verify JWT bearer token and attach decoded user payload to req.user.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

/**
 * Attach req.user if a valid token is supplied, otherwise continue anonymously.
 */
function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.slice(7), JWT_SECRET);
    } catch (_err) {
      // Ignore invalid optional token
    }
  }
  return next();
}

/**
 * Restrict route access to specific user roles.
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`
      });
    }
    return next();
  };
}

module.exports = { authenticateToken, optionalAuth, authorizeRoles, JWT_SECRET };
