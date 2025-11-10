const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/database'); // Default DB connection

const createCollegeDatabase = async (collegeName) => {
    try {

        const databaseName = `${collegeName}`;
        const query = `CREATE DATABASE ${databaseName}`;
        await sequelize.query(query);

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

        const createCollegeUserQuery = `CREATE TABLE collegeUsers (
            id int(10) NOT NULL,
            firstName varchar(255) DEFAULT NULL,
            lastName varchar(255) DEFAULT NULL,
            collegeId int(10) NOT NULL,
            userId int(10) UNSIGNED NOT NULL,
            studentId varchar(255) DEFAULT NULL,
            degreeId int(10) UNSIGNED NOT NULL,
            departmentId int(10) UNSIGNED NOT NULL,
            passoutYear int(11) NOT NULL,
            profileBio text DEFAULT NULL,
            whatsupNumberCountryCode varchar(255) DEFAULT NULL,
            whatsupNumber varchar(255) DEFAULT NULL,
            linkedinProfileUrl varchar(255) DEFAULT NULL,
            status enum('pending', 'accepted', 'rejected') DEFAULT 'pending',
            createdAt timestamp NOT NULL DEFAULT current_timestamp(),
            updatedAt timestamp NOT NULL DEFAULT current_timestamp()
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
        await collegeDbConnection.query(createCollegeUserQuery);

        const createCollegeUserEducationQuery = `CREATE TABLE collegeUserEducations (
            id int(10) UNSIGNED NOT NULL,
            collegeUserId int(10) UNSIGNED NOT NULL,
            userId int(10) UNSIGNED NOT NULL,
            collegeId int(10) UNSIGNED NOT NULL,
            degreeId int(10) UNSIGNED NOT NULL,
            countryId int(10) UNSIGNED DEFAULT NULL,
            cityId int(10) UNSIGNED DEFAULT NULL,
            createdAt timestamp NOT NULL DEFAULT current_timestamp(),
            updatedAt timestamp NOT NULL DEFAULT current_timestamp()
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
        await collegeDbConnection.query(createCollegeUserEducationQuery);

        const createCollegeUserEmployeementQuery = `CREATE TABLE collegeUserEmployments (
            id int(10) UNSIGNED NOT NULL,
            collegeUserId int(10) UNSIGNED NOT NULL,
            userId int(10) UNSIGNED NOT NULL,
            companyId int(10) UNSIGNED NOT NULL,
            jobId int(10) UNSIGNED NOT NULL,
            companyUrl varchar(255) DEFAULT NULL,
            countryId int(10) UNSIGNED DEFAULT NULL,
            cityId int(10) UNSIGNED DEFAULT NULL,
            createdAt timestamp NOT NULL DEFAULT current_timestamp(),
            updatedAt timestamp NOT NULL DEFAULT current_timestamp()
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`;
        await collegeDbConnection.query(createCollegeUserEmployeementQuery);

        return 'done';

    } catch (error) {
        console.error('Error creating new college database:', error);
        return 'done';
    }
};

module.exports = createCollegeDatabase;
