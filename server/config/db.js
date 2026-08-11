const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;

  if (!uri && process.env.NODE_ENV !== 'production') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'student-success-platform' },
    });
    uri = memoryServer.getUri('student-success-platform');
    console.log('[db] MONGODB_URI not set — started an in-memory MongoDB for local development.');
  }

  if (!uri) {
    throw new Error('MONGODB_URI must be set in production.');
  }

  await mongoose.connect(uri);
  console.log(`[db] MongoDB connected: ${mongoose.connection.host}`);

  return { usedMemoryServer: !!memoryServer };
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
