const passport = require('passport');
const User = require('../models/user');

// Authentication middleware to check if user is logged in
const requireAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/auth/login');
};

// Role-based authorization middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.redirect('/auth/login');
    }
    
    if (roles.includes(req.user.role)) {
      return next();
    }
    
    // User doesn't have required role
    res.status(403).render('error', {
      message: 'Access denied. You do not have permission to access this resource.',
      error: { status: 403 }
    });
  };
};

// Middleware to require student role
const requireStudent = requireRole(['student']);

// Middleware to require staff role
const requireStaff = requireRole(['staff']);

// Middleware to require either student or staff role
const requireUser = requireRole(['student', 'staff']);

// Middleware to pass user info to views
const passUserToView = (req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.isAuthenticated = req.isAuthenticated();
  next();
};

module.exports = {
  requireAuth,
  requireRole,
  requireStudent,
  requireStaff,
  requireUser,
  passUserToView
};
