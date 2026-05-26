const { loadFromDB } = require('../models/InMemoryData');

const connectDB = async () => {
  try {
    await loadFromDB();
    console.log('Local SQLite Database Loaded successfully!');
  } catch (error) {
    console.error('Failed to load SQLite Database:', error);
  }
};

module.exports = connectDB;
