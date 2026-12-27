import mongoose from "mongoose";

let mongooseConnection = null;

export async function connectDatabase() {
  if (mongooseConnection && mongoose.connection.readyState === 1) {
    return mongooseConnection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }

  mongooseConnection = await mongoose.connect(uri, {
    dbName: "portfolio",
  });
  console.log("MongoDB connected: ", mongooseConnection.connection.name);
  return mongooseConnection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    mongooseConnection = null;
  }
}

export default { connectDatabase, disconnectDatabase };
