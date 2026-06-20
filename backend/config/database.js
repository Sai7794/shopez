const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Compatible with both MongoDB 4.4 and 7.0
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host} (v${conn.connection.db.serverConfig?.s?.description?.servers?.size ?? 'N/A'})`);

    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected.');
    });

  } catch (error) {
    console.error(`❌ MongoDB Connection Failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
