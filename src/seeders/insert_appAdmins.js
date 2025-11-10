
exports.seed = async function (knex) {
    const { hashPassword } = require('../utils/passwordBcrypt');
    const generatedHashPassword = await hashPassword('Lynksorg@123')

    await knex('appAdmins').truncate();
    await knex('appAdmins').insert([
        {
            firstName: 'Sundar',
            lastName: 'Moorthy',
            userEmail: 'superAdmin@lynksorg.com',
            password: generatedHashPassword,
            roleId: null,
            isActive: true,
            createdAt: knex.fn.now(),
            updatedAt: knex.fn.now()
        }
    ]);
};
