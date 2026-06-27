require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB...');

  // Create admin
  const existing = await User.findOne({ email: 'admin@phishguard.com' });
  if (!existing) {
    await User.create({
      name: 'Admin User',
      email: 'admin@phishguard.com',
      password: 'admin123456',
      role: 'admin',
    });
    console.log('✅ Admin created: admin@phishguard.com / admin123456');
  } else {
    console.log('ℹ️  Admin already exists');
  }

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(console.error);
