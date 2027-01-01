const mongoose = require('mongoose');

const isConfiguredUri = (uri) => {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed || trimmed === 'your_mongodb_atlas_connection_string') return false;
  return trimmed.startsWith('mongodb://') || trimmed.startsWith('mongodb+srv://');
};

const connectDB = async () => {
  const configuredUri = process.env.MONGO_URI;

  if (!isConfiguredUri(configuredUri)) {
    console.error(
      'MongoDB connection error: MONGO_URI is missing or still set to a placeholder in backend/.env'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(configuredUri, {
      dbName: 'lg4_hostel',
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    console.error(`MongoDB Atlas connection failed: ${error.message}`);
    console.error(
      'Check Atlas Network Access (IP allowlist), Database Access credentials, and MONGO_URI in backend/.env.'
    );
    return false;
  }
};

module.exports = connectDB;
