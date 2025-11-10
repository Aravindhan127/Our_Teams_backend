exports.up = function (knex) {
    const moment = require('moment');
    const currentUtcTime = moment.utc();

    return knex.schema.createTable('orgDetails', (table) => {
        table.increments('orgId').primary();
        table.string('orgName', 255).notNullable();
        table.string('orgType', 50).notNullable();
        table.integer('orgCode').nullable();
        table.string('orgEmail', 255).notNullable().unique();
        table.string('streetAddress', 255).nullable();
        table.string('city', 50).nullable();
        table.string('state', 50).nullable();
        table.string('country', 50).nullable();
        table.string('postalCode', 255).nullable();
        table.string('websiteUrl', 255).nullable();
        table.string('contactNumber', 255).nullable();
        table.string('logo', 255).nullable();
        table.string('databaseName', 255).notNullable();
        table.string('adminName', 255).nullable();
        table.integer('yearEstablished', 11).nullable();
        table.string('linkedInUrl', 255).nullable();
        table.string('twitterUrl', 255).nullable();
        table.string('facebookUrl', 255).nullable();
        table.string('instagramUrl', 255).nullable();
        table.string('additionalComments', 255).nullable();
        table.string('submittedBy', 255).nullable();
        table.boolean('isActive').defaultTo(true);
        table.boolean('isCompletedProfile').defaultTo(false);
        table.string('currentPlatform', 255).nullable();
        table.string('preferredFeatures', 255).nullable();
        table.string('integrationNeeds', 255).nullable();
        table.string('brandingFile', 255).nullable();
        table.boolean('isDataPrivacyAgreement').defaultTo(false).notNullable();
        table.boolean('isTermsAndConditions').defaultTo(false).notNullable();
        table.timestamp('createdAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));
        table.timestamp('updatedAt').defaultTo(currentUtcTime.format('YYYY-MM-DD HH:mm:ss'));

        // Indexes
        table.index(['orgType'], 'org_details_index_orgType');
        table.index(['isActive'], 'org_details_index_isActive');
        table.index(['orgEmail'], 'org_details_index_orgEmail');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTable('orgDetails');
};
