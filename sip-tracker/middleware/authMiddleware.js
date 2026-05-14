const { verifytoken } = require('../utility/authManager');

const getTokenFromHeader = (authorizationHeader) => {
    if (!authorizationHeader) {
        return null;
    }

    if (authorizationHeader.startsWith('Bearer ')) {
        return authorizationHeader.slice(7).trim();
    }

    return authorizationHeader.trim();
};

const authenticate = (req, res, next) => {
    const token = getTokenFromHeader(
        req.headers.authorization
    );

    if (!token) {
        return res.status(401).json({
            message: 'Authentication token is required'
        });
    }

    const decoded = verifytoken(token);

    if (!decoded) {
        return res.status(401).json({
            message: 'Authentication failed'
        });
    }

    req.user = decoded;
    next();
};

const requireAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access is required'
        });
    }

    next();
};

module.exports = {
    authenticate,
    requireAdmin
};
