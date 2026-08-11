require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedDatabase } = require('./seed/seed');

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await seedDatabase();
    }
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[server] AI Student Success Platform API running on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('[server] Failed to start:', err);
    process.exit(1);
  }
};

start();

process.on('unhandledRejection', (err) => {
  console.error('[server] Unhandled rejection:', err);
});
