const { testDbConnection } = require('../lib/db');
const { testRazorpayConnection, key_id } = require('../lib/razorpay');

async function main() {
  console.log('==================================================');
  console.log('RailReserve Connection Verification');
  console.log('==================================================\n');

  // 1. Test Razorpay Credentials
  console.log('1. Testing Razorpay API Test Mode...');
  console.log(`   Key ID in use: ${key_id}`);
  const rzResult = await testRazorpayConnection();
  if (rzResult.success) {
    console.log('   ✅ Razorpay API connection SUCCESSFUL! Authenticated with Test Mode.');
  } else {
    console.log('   ❌ Razorpay API connection FAILED:', rzResult.error);
  }

  console.log('\n--------------------------------------------------\n');

  // 2. Test Local MySQL Database
  console.log('2. Testing Local MySQL Database Connection...');
  console.log(`   Host: ${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || 3306}`);
  console.log(`   Database: ${process.env.DB_NAME || 'railway_reservation'}`);
  const dbResult = await testDbConnection();
  if (dbResult.success) {
    console.log('   ✅ Local MySQL Database connection SUCCESSFUL!');
  } else {
    console.log('   ⚠️  Local MySQL Database connection FAILED:');
    console.log(`      Error: ${dbResult.error}`);
    console.log('      (Note: Please ensure XAMPP MySQL is started in your XAMPP Control Panel).');
  }

  console.log('\n==================================================\n');
  process.exit(0);
}

main().catch(err => {
  console.error('Unexpected error during test:', err);
  process.exit(1);
});
