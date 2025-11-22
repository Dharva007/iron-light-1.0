import mongoose from 'mongoose';

const connect = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Database connected");
  } catch (error) {
    console.log("❌ Database connection error:", error);
  }
};

export default { connect };  