const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/database'); // Default DB connection
const getDatabaseConnection = async (databaseName) => {
    // try {

    const collegeDbConnection = new Sequelize(
        databaseName,
        process.env.DB_USER,
        process.env.DB_PASS,
        {
            logging: false,
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            dialect: process.env.DB_DIALECT,
            pool: {
                max: 10,
                min: 0,
                acquire: 30000,
                idle: 10000
            }
        });

    await collegeDbConnection.authenticate();
    console.log(`Successfully connected to ${databaseName}`);

    return collegeDbConnection;

    // } catch (error) {
    //     return 'done';
    // }
};

module.exports = { getDatabaseConnection };
