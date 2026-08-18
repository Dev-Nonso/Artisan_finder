/**
 * FILE PURPOSE:
 * Database connection configuration using Mongoose to connect Node.js to MongoDB.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - mongoose: Object Data Modeling (ODM) library that manages relationships, schemas, and queries for MongoDB.
 */

const mongoose = require('mongoose');

/**
 * connectDB Function:
 * Asynchronously establishes connection with MongoDB instance.
 * Uses environment variable MONGO_URI, defaulting to local MongoDB URI if not provided.
 */
const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || 'mongodb+srv://artisan_finder:Ogbonnaya15@artisanfinder.2jmlci6.mongodb.net/artisan_finder';
    
    // Mongoose connect returns a connection promise
    const conn = await mongoose.connect(connStr);

    console.log(`[Database] MongoDB Connected Successfully to Host: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    // Exit process with failure code (1) if database connection fails in production/dev
    process.exit(1);
  }
};

module.exports = connectDB;
