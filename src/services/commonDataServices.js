
import {
    RefFilterType,
    RefFilterLocation,
    RefCollegeDegree,
    RefCollegeDepartment,
    Location,
    OrgDetail,
    Version,
    OrgAdmin
} from "../models";
const { Op, Sequelize, where } = require('sequelize');
const knex = require('knex');
const path = require('path');
const jwToken = require('jsonwebtoken');
const { multiDBwithAssociation } = require('../models/org/index');
const jwt = require('jsonwebtoken');
const util = require('util');

const verifyToken = util.promisify(jwt.verify);
const tokenSecret = process.env.JWT_SECRET || "fallbackRandomSecret";

const commonDataServices = {

    async getCommonData(req, res) {
        const { listType, search, state, country } = req.query;
        let listData = [];
        let dataCount = null;

        if (listType == 'city') {
            const whereConditions = {
                ...(search && {
                    city: { [Op.like]: `%${search}%` },
                }),
                ...(state && {
                    state: { [Op.like]: `${state}` },
                }),
                ...(country && {
                    country: { [Op.like]: `${country}` },
                }),
            };

            const { rows, count } = await Location.findAndCountAll({
                where: whereConditions,
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('city')), 'city']],
                order: [['city', 'ASC']],
            });
            listData = rows;

        } else if (listType == 'state') {

            const whereConditions = {
                ...(search && {
                    state: { [Op.like]: `%${search}%` },
                }),
                ...(country && {
                    country: { [Op.like]: `${country}` },
                }),
            };

            const { rows, count } = await Location.findAndCountAll({
                where: whereConditions,
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('state')), 'state']],
                order: [['state', 'ASC']],
            });

            listData = rows;

        } else if (listType == 'country') {

            const whereConditions = {
                ...(search && {
                    country: { [Op.like]: `%${search}%` },
                }),
            };

            const rows = await Location.findAll({
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('country')), 'country']],
                where: whereConditions,
                order: [['country', 'ASC']],
            });

            listData = rows;

        } else if (listType == 'job') {

            const whereConditions = {
                ...(search && {
                    filterValue: { [Op.like]: `%${search}%` },
                }),
                filterCategory: 'job'
            };

            const { rows, count } = await RefFilterType.findAndCountAll({
                where: whereConditions,
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('filterValue')), 'filterValue']],
                order: [['filterValue', 'ASC']],
            });

            listData = rows;
            dataCount = count;

        } else if (listType == 'company') {

            const whereConditions = {
                ...(search && {
                    filterValue: { [Op.like]: `%${search}%` },
                }),
                filterCategory: 'company'
            };

            const { rows, count } = await RefFilterType.findAndCountAll({
                where: whereConditions,
                attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('filterValue')), 'filterValue']],
                order: [['filterValue', 'ASC']],
            });

            listData = rows;
            dataCount = count;

        } else if (listType == 'degree') {

            const whereConditions = {
                ...(search && {
                    degreeName: { [Op.like]: `%${search}%` },
                }),
            };

            const { rows, count } = await RefCollegeDegree.findAndCountAll({
                where: whereConditions,
                order: [['degreeName', 'ASC']],
            });

            listData = rows;
            dataCount = count;
        } else if (listType == 'department') {

            const whereConditions = {
                ...(search && {
                    deptName: { [Op.like]: `%${search}%` },
                }),
            };

            const { rows, count } = await RefCollegeDepartment.findAndCountAll({
                where: whereConditions,
                order: [['deptName', 'ASC']],
            });

            listData = rows;
            dataCount = count;
        } else if (listType == 'college') {

            const whereConditions = {
                ...(search && {
                    filterValue: { [Op.like]: `%${search}%` },
                }),
                filterCategory: 'college'
            };

            const { rows, count } = await RefFilterType.findAndCountAll({
                where: whereConditions,
                order: [['filterValue', 'ASC']],
            });

            listData = rows;
            dataCount = count;

        }

        return {
            listData, dataCount
        }
    },

    async runMigrations(req, res) {
        let { rows: getAllOrgsData, count: total } = await OrgDetail.findAndCountAll({
            where: {
                databaseName: {
                    [Op.ne]: null
                }
            }
        });

        for (const orgItem of getAllOrgsData) {

            if (!orgItem.databaseName) {
                continue;
            }
            const collegeDbConnection = new Sequelize(orgItem.databaseName, process.env.DB_USER, process.env.DB_PASS, {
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
            console.log(`✅ Connected to new database: ${orgItem.databaseName}`);

            const db = knex({
                client: 'mysql2',
                connection: {
                    host: process.env.DB_HOST,
                    user: process.env.DB_USER,
                    password: process.env.DB_PASS,
                    database: orgItem.databaseName,
                },
                migrations: {
                    directory: path.resolve(__dirname, '../migrations'),
                },
            });

            const specificMigrations = [
                '20250608190140_add_fields_to_instOrgUsers.js',
            ];

            try {
                for (const migrationFile of specificMigrations) {
                    const migrationPath = path.resolve(__dirname, '../migrations', migrationFile);
                    console.log(`🚀 Running migration: ${migrationPath}`);

                    const migrationAlreadyRun = await db('knex_migrations')
                        .where('name', migrationFile)
                        .first();

                    if (!migrationAlreadyRun) {
                        await db.migrate.latest({
                            directory: path.resolve(__dirname, '../migrations'),
                            name: migrationFile,
                        });
                        console.log(`✅ Migration ${migrationFile} completed successfully`);
                    } else {
                        console.log(`🔶 Migration ${migrationFile} already applied`);
                    }
                }

                console.log(`✅ All migrations completed successfully for "${orgItem.databaseName}"`);
            } catch (err) {
                console.error(`❌ Error running migrations for "${orgItem.databaseName}": ${err.message}`);
            } finally {
                await db.destroy();
            }

        }

        return 'done';

    },

    async unsubscribeEmail(req, res) {
        const decoded = await verifyToken(req.params.token, tokenSecret);
        const orgData = await OrgDetail.findOne({ where: { orgId: decoded.orgId } });

        if (!orgData) {
            return res.status(404).json({ error: 'Organization not found' });
        }

        const { db } = await multiDBwithAssociation(orgData.databaseName || process.env.DB_NAME, orgData);

        if (decoded.userType === 'orgUser' && orgData.orgType === 'college') {
            await db.InstCollegeUser.update({ isMailAllowed: false }, { where: { personId: decoded.userId } });
        } else if (decoded.userType === 'orgUser' && orgData.orgType === 'organisation') {
            await db.InstOrgUser.update({ isMailAllowed: false }, { where: { personId: decoded.userId } });
        } else if (decoded.userType === 'admin') {
            await OrgAdmin.update({ isMailAllowed: false }, { where: { orgAdminId: decoded.userId } });
        }

        return orgData.orgName;
    },

    async getDeviceVersion(req, res) {
        const { deviceType } = req.query;

        let versionData = await Version.findOne({
            where: { deviceType }
        });

        return {
            data: versionData.dataValues
        };
    },

    async updateDeviceVersion(req, res) {
        const { deviceType, version, buildNumber } = req.body;

        const [updatedCount] = await Version.update(
            { version, buildNumber },
            { where: { deviceType } }
        );

        return true;
    }

}

module.exports = commonDataServices;