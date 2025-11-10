exports.seed = async function (knex) {
    await knex('versions').truncate();

    await knex('versions').insert([
        {
            deviceType: 'Android',
            version: '1.0.0',
            buildNumber: 100,
        },
        {
            deviceType: 'iOS',
            version: '1.0.0',
            buildNumber: 101,
        }
    ]);
};
