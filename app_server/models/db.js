const mongoose = require('mongoose');
// Load environment variables from .env if present
try { require('dotenv').config(); } catch (_) {}

const dbURI = process.env.MONGODB_URI || 'mongodb://localhost/SmartDine';

mongoose.connect(dbURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
  console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', err => {
  console.log('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

const gracefulShutdown = (msg, callback) => {
  mongoose.connection.close(() => {
  console.log(`Mongoose disconnected through ${msg}`);
    callback();
  });
};

// Nodemon restart
process.once('SIGUSR2', () => {
  gracefulShutdown('nodemon restart', () => {
  process.kill(process.pid, 'SIGUSR2');
  });
});

// App termination
process.on('SIGINT', () => {
  gracefulShutdown('app termination', () => {
  process.exit(0);
  });
});

// Heroku app termination
process.on('SIGTERM', () => {
  gracefulShutdown('Heroku app shutdown', () => {
  process.exit(0);
  });
});

module.exports = mongoose.connection; // optional export
