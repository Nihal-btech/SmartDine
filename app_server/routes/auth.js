const express = require('express');
const passport = require('passport');
const User = require('../models/user');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /auth/login - Show login page
router.get('/login', (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect('/');
  }
  res.render('auth/login', { 
    title: 'Login',
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// POST /auth/login - Handle login with role-based redirect
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) { return next(err); }
    if (!user) {
      if (info && info.message) req.flash('error', info.message);
      return res.redirect('/auth/login');
    }
    req.logIn(user, function(err) {
      if (err) { return next(err); }
      // Redirect based on role
      if (user.role === 'staff') {
        return res.redirect('/kitchen/dashboard');
      }
      return res.redirect('/');
    });
  })(req, res, next);
});

// GET /auth/register - Show registration page
router.get('/register', (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect('/');
  }
  res.render('auth/register', { 
    title: 'Register',
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// POST /auth/register - Handle registration
router.post('/register', async (req, res) => {
  try {
    const { email, password, confirmPassword, firstName, lastName, role, studentId, staffId } = req.body;
    
    // Validation
    if (!email || !password || !firstName || !lastName || !role) {
      req.flash('error', 'All fields are required');
      return res.redirect('/auth/register');
    }
    
    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match');
      return res.redirect('/auth/register');
    }
    
    if (password.length < 6) {
      req.flash('error', 'Password must be at least 6 characters long');
      return res.redirect('/auth/register');
    }
    
    if (!['student', 'staff'].includes(role)) {
      req.flash('error', 'Invalid role selected');
      return res.redirect('/auth/register');
    }
    
    // Check if role-specific ID is provided
    if (role === 'student' && !studentId) {
      req.flash('error', 'Student ID is required for student registration');
      return res.redirect('/auth/register');
    }
    
    if (role === 'staff' && !staffId) {
      req.flash('error', 'Staff ID is required for staff registration');
      return res.redirect('/auth/register');
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [
        { email: email.toLowerCase() },
        ...(role === 'student' ? [{ studentId }] : []),
        ...(role === 'staff' ? [{ staffId }] : [])
      ]
    });
    
    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        req.flash('error', 'Email already registered');
      } else if (existingUser.studentId === studentId) {
        req.flash('error', 'Student ID already registered');
      } else if (existingUser.staffId === staffId) {
        req.flash('error', 'Staff ID already registered');
      }
      return res.redirect('/auth/register');
    }
    
    // Create new user
    const userData = {
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
      role
    };
    
    if (role === 'student') {
      userData.studentId = studentId;
    } else {
      userData.staffId = staffId;
    }
    
    const user = new User(userData);
    await user.save();
    
    req.flash('success', 'Registration successful! Please login with your credentials.');
    res.redirect('/auth/login');
    
  } catch (error) {
    console.error('Registration error:', error);
    req.flash('error', 'Registration failed. Please try again.');
    res.redirect('/auth/register');
  }
});

// POST /auth/logout - Handle logout
router.post('/logout', requireAuth, (req, res) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', 'You have been logged out successfully.');
    res.redirect('/auth/login');
  });
});

// GET /auth/logout - Alternative logout route
router.get('/logout', requireAuth, (req, res) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', 'You have been logged out successfully.');
    res.redirect('/auth/login');
  });
});

// GET /auth/profile - Show user profile
router.get('/profile', requireAuth, (req, res) => {
  res.render('auth/profile', { 
    title: 'Profile',
    user: req.user
  });
});

module.exports = router;
