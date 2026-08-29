const { sequelize } = require('../config/database');
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');

const createAdmin = async () => {
  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Admin credentials
    const adminData = {
      email: 'bakhar@gmail.com',
      password: '878787',
      name: 'Bakhar Admin',
      phone: '+966 50 000 0000',
      role: 'super_admin',
      status: 'active'
    };

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({
      where: { email: adminData.email }
    });

    if (existingAdmin) {
      console.log('⚠️ Admin already exists:');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Name: ${existingAdmin.name}`);
      console.log(`   Role: ${existingAdmin.role}`);
      return;
    }

    // Create admin
    const admin = await Admin.create(adminData);

    console.log('✅ Admin created successfully!');
    console.log('📋 Admin Details:');
    console.log(`   ID: ${admin.id}`);
    console.log(`   Name: ${admin.name}`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Role: ${admin.role}`);
    console.log(`   Status: ${admin.status}`);
    console.log('🔑 Login Credentials:');
    console.log(`   Email: ${adminData.email}`);
    console.log(`   Password: ${adminData.password}`);

    // Verify admin was created
    const verifyAdmin = await Admin.findOne({
      where: { email: adminData.email },
      attributes: { exclude: ['password'] }
    });

    if (verifyAdmin) {
      console.log('✅ Admin verified in database');
    }

  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await sequelize.close();
  }
};

// Run the function
createAdmin();