const fs = require('fs');
const path = require('path');

const BATCH_SIZE = 200;

exports.seed = async function (knex) {
    await knex('locations').del();
    const locationsData = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, 'locations.json'), 'utf-8')
    );
    for (let i = 0; i < locationsData.length; i += BATCH_SIZE) {
        const batch = locationsData.slice(i, i + BATCH_SIZE);
        await knex('locations').insert(batch);
    }
};
