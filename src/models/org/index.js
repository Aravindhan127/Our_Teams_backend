const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
require('dotenv').config();

const dbInstances = {}; // key: orgId -> Sequelize instance

function getDbInstance(orgId) {
    let instance = dbInstances[orgId] || null;
    return instance;
}

function registerDbInstance(orgId, sequelizeInstance) {
    dbInstances[orgId] = sequelizeInstance;
}

function removeDbInstance(orgId) {
    delete dbInstances[orgId];
}

export const multiDBwithAssociation = async function (db_name, orgData) {
    const basename = path.basename(__filename);
    const db = {};

    const orgId = orgData?.orgId;
    let sequelizeExist = await getDbInstance(orgId);

    if (sequelizeExist) {
        try {
            await sequelizeExist.authenticate();
        } catch (err) {
            removeDbInstance(orgId);
            sequelizeExist = await getDbInstance(orgId);
        }
    }

    let sequelize = !sequelizeExist || sequelizeExist?.connectionManager?.pool == null ?
        (orgData && orgData.isExternalDbExist ? new Sequelize(
            orgData.databaseName,
            orgData.dbUserName,
            orgData.dbPassword,
            {
                logging: false,
                host: orgData.dbHostName,
                port: process.env.DB_PORT,
                dialect: process.env.DB_DIALECT,

            }
        ) : new Sequelize(
            db_name,
            process.env.DB_USER,
            process.env.DB_PASS,
            {
                logging: false,
                host: process.env.DB_HOST,
                port: process.env.DB_PORT,
                dialect: process.env.DB_DIALECT,
            }
        )) : sequelizeExist;

    registerDbInstance(orgId, sequelize);
    const modelsPath = path.join(__dirname, '../');
    // const modelsPath = path.join(__dirname);
    fs.readdirSync(modelsPath)
        .filter(file => file.indexOf('.') !== 0 && file !== basename && file.slice(-3) === '.js')
        .forEach((file) => {
            const modelFile = require(path.join(modelsPath, file)); // Load model file
            if (typeof modelFile === 'function') { // Ensure it's a function
                const model = modelFile(sequelize, Sequelize.DataTypes); // Initialize model
                db[model.name] = model;
            } else {
                console.error(`Model file ${file} does not export a function`);
            }
        });

    Object.keys(db).forEach((modelName) => {
        if (db[modelName].associate) {
            db[modelName].associate(db);
        }
    });

    db.sequelize = sequelize;
    db.Sequelize = Sequelize;

    return { db, sequelize };
};
