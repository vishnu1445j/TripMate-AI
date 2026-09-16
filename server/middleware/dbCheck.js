import mongoose from 'mongoose';

export const requireDB = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      databaseReady: false,
      message: 'MongoDB is currently offline or in standby. Please verify MongoDB is running or configure MONGODB_URI in server/.env.'
    });
  }
  next();
};
