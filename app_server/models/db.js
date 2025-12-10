const mongoose = require('mongoose');
try { require('dotenv').config(); } catch (_) {}

// Use Render / Atlas URI or fallback to local
const dbURI = process.env.MONGODB_URI || 'mongodb://localhost/SmartDine';

// Connect (no deprecated options in Mongoose 6+)
mongoose.connect(dbURI)
  .then(() => console.log(`Mongoose connected to ${dbURI}`))
  .catch(err => console.log("Mongoose connection error:", err));

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// ---------------------------
// FIXED GRACEFUL SHUTDOWN
// ---------------------------
const gracefulShutdown = async (msg) => {
  try {
    await mongoose.connection.close();
    console.log(`Mongoose disconnected through ${msg}`);
  } catch (err) {
    console.log("Error during mongoose shutdown:", err);
  }
};

// Nodemon restart
process.once('SIGUSR2', () => {
  gracefulShutdown('nodemon restart').then(() => {
    process.kill(process.pid, 'SIGUSR2');
  });
});

// App termination (Ctrl+C)
process.on('SIGINT', () => {
  gracefulShutdown('app termination').then(() => {
    process.exit(0);
  });
});

// Render / Heroku termination
process.on('SIGTERM', () => {
  gracefulShutdown('platform shutdown').then(() => {
    process.exit(0);
  });
});

module.exports = mongoose.connection;
