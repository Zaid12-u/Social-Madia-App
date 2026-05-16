import mongoose from 'mongoose';

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database is connected');
  } catch (err) {
    console.log('Error connecting database:', err.message);
    process.exit(1);
  }
}

export default connectDB;