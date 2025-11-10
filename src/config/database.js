require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        logging: false,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: process.env.DB_DIALECT,
        dialectOptions: {
            connectTimeout: 30000,
            timezone: "Z",
        },
        timezone: '+00:00',
        charset: "utf8mb4",
        collation: "utf8mb4_unicode_ci",
    }
    
);

async function testConnection() {
    try {
        await sequelize.authenticate();
        // console.log('✅ Connection has been established successfully.');

        // Show all databases
        const [databases] = await sequelize.query('SHOW DATABASES;');
        // console.log('📂 Available Databases:', databases);

        // Fetch data from appAdmins
        const [admins] = await sequelize.query('SELECT * FROM appAdmins;');
        // console.log('👤 Admin Data:', admins);
    } catch (error) {
        console.error('❌ Unable to connect to the database:', error);
    }
}

// Run the test function
testConnection();

module.exports = { sequelize };
