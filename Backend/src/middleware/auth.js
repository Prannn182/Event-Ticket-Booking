const jwt = require('jsonwebtoken');
const User = require('../models/user');

exports.protect = async (req, res, next) => {
    // Get token from Authorization header
    let token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    try {
        // Verify token with JWT secret
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Find user and attach to request
        req.user = await User.findById(decoded.id);
        
        next();
    } catch (error) {
        res.status(401).json({ message: 'Not authorized' });
    }
};