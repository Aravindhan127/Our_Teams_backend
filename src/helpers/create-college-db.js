const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/database'); // Default DB connection
const knex = require('knex');
const path = require('path');

const createCollegeDatabase = async (collegeName, orgData) => {
    try {
        const databaseName = `${collegeName}`;
        console.log(`🚀 Creating database: ${databaseName}`);
        console.log('orgData', orgData.isExternalDbExist)

        if (!orgData.isExternalDbExist) {
            await sequelize.query(`CREATE DATABASE ${databaseName}`);
            console.log(`✅ Database "${databaseName}" created successfully`);

            // Connect to the newly created database
            const collegeDbConnection = new Sequelize(databaseName, process.env.DB_USER, process.env.DB_PASS, {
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
            console.log(`✅ Connected to new database: ${databaseName}`);
        } else {
            const collegeDbConnection = new Sequelize(orgData.databaseName, orgData.dbUserName, orgData.dbPassword, {
                logging: false,
                host: orgData.dbHostName,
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
            console.log(`✅ Connected to exsting database: ${orgData.databaseName}`);
        }
        // Create new database

        // Initialize Knex for running migrations
        const db = orgData.isExternalDbExist ? knex({
            client: 'mysql2',
            connection: {
                host: orgData.dbHostName,
                user: orgData.dbUserName,
                password: orgData.dbPassword,
                database: orgData.databaseName,
            },
            migrations: {
                directory: path.resolve(__dirname, '../migrations'), // Ensure correct path
            },
        }) : knex({
            client: 'mysql2',
            connection: {
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASS,
                database: databaseName,
            },
            migrations: {
                directory: path.resolve(__dirname, '../migrations'), // Ensure correct path
            },
        });

        // List of specific migration files to run
        const specificMigrations = [
            // inst_adminNotifications
            '20250127100555_create_inst_adminNotifications.js',
            '20250311035130_add_field_to_inst_adminNotifications.js',
            '20250405195312_add_fields_to_inst_adminNotifications.js',

            // inst_chats
            '20250119173240_create_chats.js',

            // inst_collegeDegrees
            '20241229184345_create_inst_collegeDegree_table.js',

            //inst_collegeDepartments
            '20241229184208_create_inst_collegeDepartments_table.js',

            //inst_collegePrograms
            '20241228104505_create_inst_collegePrograms_tables.js',

            // inst_collegeUsers
            '20241231035049_create_inst_collegeUsers_table.js',
            '20250104043322_add_fields_to_inst_collegeUsers.js',
            '20250109043034_add_fields_to_inst_collegeUsers.js',
            '20250130183527_add_fields_to_collegeUSers.js',
            '20250217191539_add_field_instColgUsers.js',
            '20250305062932_add_fields_to_inst_colgUser.js',
            '20250311041459_add_field_to_inst_college_users.js',
            '20250429025558_add_fields_to_instCollegeUsers.js',
            '20250503184458_add_isMailAllow_fields_to_inst_colgUsers.js',
            '20250509044759_add_fields_to_inst_college_users.js',

            // inst_favouriteLounges
            '20250129184450_create_inst_favouriteLongues_table.js',
            '20250318191705_add_fields_to_InstFavouriteLounge.js',

            // inst_favouriteNews
            '20250120172050_create_inst_favouriteNews_table.js',

            // inst_filterLocations
            '20241231180150_create_inst_filterLocations_table.js',
            '20250107181645_add_field_to_inst_filterLocations.js',

            //inst_filterTypes
            '20241231043515_create_inst_filterTypes_table.js',
            '20250107181755_add_field_to_inst_filterTypes.js',

            // inst_followLounges
            '20250219040833_create_table_follow_lounge.js',
            '20250318213238_add_fields_to_InstFollowLounge.js',

            // inst_loungeComments
            '20250129184543_create_inst_longueComments_table.js',
            '20250318214642_add_fields_to_InstLoungeComment.js',

            // inst_loungeMedia
            '20250128181544_create_table_inst_loungeMedia.js',

            // inst_lounges
            '20250128180059_create_table_inst_lounges.js',
            '20250213111246_add_field_to_inst_lounges.js',
            '20250216190742_add_fields_to_inst_lounges.js',
            '20250217193912_add_field_inst_lounges.js',
            '20250317193409_add_fields_to_inst_lounges.js',

            // inst_newsLetterComments
            '20250120172031_create_inst_newsLetterComments_table.js',

            // inst_newsLetters
            '20250119163004_create_newsletter_table.js',

            // inst_orgChapters
            '20241231200259_create_inst_orgChapters_table.js',

            // inst_orgUsers
            '20241231043137_create_inst_orgUsers_table.js',
            '20250104044812_add_fields_to_inst_orgUSers.js',
            '20250109043027_add_fields_to_inst_orgUsers.js',
            '20250130183815_add_fields_to_orgUsers.js',
            '20250217191533_add_field_instOrgUsers.js',
            '20250305062937_add_fields_to_inst_orgUser.js',
            '20250311041518_add_field_to_inst_org_users.js',
            '20250429030014_add_fields_to_instOrgUsers.js',
            '20250503184448_add_isMailAllow_fields_to_instOrgUsers.js',
            '20250509044806_add_fields_to_inst_org_users.js',
            '20250608190140_add_fields_to_instOrgUsers.js',

            // inst_pollOptions
            '20250216190905_create_lounge_poll.js',

            // inst_pollOptionVotes
            '20250224101204_create_table_pollOptionsVotes.js',

            // inst_pollVotes
            '20250216193751_create_poll_votes.js',

            // inst_saveNews
            '20250120172100_create_inst_saveNews_table.js',

            // inst_userActivities
            '20250107183958_create_inst_userActivities_table.js',
            '20250413122602_add_fields_to_userActivities.js',

            // inst_userConnections
            '20241229183623_create_inst_userConnections_table.js',

            // inst_userEducations
            '20241228125945_create_inst_userEducations_table.js',
            '20250104043117_add_fields_to_inst_userEducations.js',

            // inst_userEmployments
            '20241228125639_create_inst_userEmployement_table.js',
            '20250116133353_add_field_to_inst_userEmployments.js',
            '20250210194227_add_fields_to_inst_userEmployments.js',

            // inst_userInvitations
            '20250127173126_create_inst_userInvitation.js',

            // inst_userNotifications
            '20241229184026_create_inst_userNotifications_table.js',
            '20250219042957_add_field_to_inst_userNotifications.js',
            '20250317055740_add_fields_to_inst_userNotifications.js',
            '20250407034620_add_fields_to_inst_userNotifications.js',

            // inst_orgEvents
            '20250320180255_create_inst_orgEvents_table.js',
            '20250325175415_add_fields_in_instOrgEvent_table.js',
            '20250327115045_remove_field_from_instOrgEvent.js',
            '20250331072641_add_fields_to_inst_orgEvents.js',
            '20250402200017_add_fields_to_inst_orgEvents.js',
            '20250408074544_add_field_to_inst_orgEvents.js',
            '20250418032611_add_fields_to_instEvents.js',

            // inst_eventCategories
            '20250320182258_create_inst_eventCategories_table.js',

            // inst_eventSchedules
            '20250320182406_create_inst_eventSchedules_table.js',

            // inst_eventTickets
            '20250320182542_create_inst_eventTickets_table.js',
            '20250327045331_add_fields_to_InstEventTicket.js',
            '20250327112324_add_field_in_instEventTickets.js',

            //inst_eventGuestDetails
            '20250325175502_create_inst_eventGuestDetails.js',
            '20250326151759_alter_field_in_instEventGuestDetail_table.js',
            '20250328060311_add_field_in_instEventGuests.js',
            '20250328095915_add_field_in_instEventGuestDetail.js',
            '20250331210131_create_add_fields_to_inst_eventGuestDetails.js',
            '20250404043659_add_fields_to_inst_eventGuestDetails.js',

            // inst_eventOrderHistories
            '20250331210109_create_inst_eventOrderHistories.js',

            // inst_mailCompaigns
            '20250409020330_create_inst_mMail_comapaign.js',
            '20250509032750_add_fields_to_inst_mail_campaign.js',
            '20250522045628_add_fields_to_instMailComapaign.js',

            // inst_userDeviceTokens
            '20250413191441_create_table_instUserDeviceToken.js',

            // inst_orgMentors
            '20250428041128_create_inst_orgMentors.js',
        ];

        console.log(`🔍 Checking migrations in: ${path.resolve(__dirname, '../migrations')}`);

        // Run migrations sequentially
        for (const migrationFile of specificMigrations) {
            const migrationPath = path.resolve(__dirname, '../migrations', migrationFile);

            console.log(`🚀 Running migration: ${migrationFile}`);
            await db.migrate.up({ name: migrationFile }); // Run migration by filename

            console.log(`✅ Migration ${migrationFile} completed successfully`);
        }

        await db.destroy();
        console.log(`🎉 All migrations completed successfully for "${databaseName}"`);

        return 'done';

    } catch (error) {
        console.error(`❌ Error creating new college database: ${error.message}`);
        return 'error';
    }
};

module.exports = createCollegeDatabase;
