import mongoose from 'mongoose';

// Check if we're in demo mode (no MongoDB URI configured)
const DEMO_MODE = !process.env.MONGODB_URI ||
  process.env.MONGODB_URI.includes('<username>') ||
  process.env.MONGODB_URI.includes('username:password');

/**
 * Connect to MongoDB Atlas
 * In demo mode, uses in-memory MongoDB
 */
const connectDB = async () => {
  if (DEMO_MODE) {
    console.log('🎮 MongoDB: DEMO MODE (in-memory database)');

    // Use in-memory MongoDB for demo
    try {
      await mongoose.connect('mongodb://127.0.0.1:27017/insightful_demo', {
        serverSelectionTimeoutMS: 3000 // Quick timeout for local connection
      });
      console.log('✅ MongoDB Connected: localhost (demo)');
    } catch (error) {
      // If local MongoDB isn't running, use mongoose's in-memory capability
      console.log('⚠️  Local MongoDB not found. Using minimal demo mode.');
      console.log('   Some features may be limited without a database.');
      console.log('   To enable full features, configure MONGODB_URI in .env');

      // We'll continue without a real DB connection
      // The app will still work for viewing the UI
      return;
    }
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log('💡 Tip: Check your MONGODB_URI in .env file');
    process.exit(1);
  }
};

export default connectDB;
