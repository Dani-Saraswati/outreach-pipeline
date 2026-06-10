require('dotenv').config();

const required = [
  'OCEAN_API_KEY',
  'PROSPEO_API_KEY',
  'BREVO_API_KEY',
  'FROM_EMAIL',
  'FROM_NAME'
];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Missing required env variable: ${key}`);
    process.exit(1);
  }
}

module.exports = {
  OCEAN_API_KEY: process.env.OCEAN_API_KEY,
  PROSPEO_API_KEY: process.env.PROSPEO_API_KEY,
  BREVO_API_KEY: process.env.BREVO_API_KEY,
  FROM_EMAIL: process.env.FROM_EMAIL,
  FROM_NAME: process.env.FROM_NAME,
};