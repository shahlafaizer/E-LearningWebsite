import mongoose from 'mongoose'

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elearning_finalyear'
  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: true,
  })
  console.log('MongoDB connected: ' + connection.connection.host)
}

export default connectDB