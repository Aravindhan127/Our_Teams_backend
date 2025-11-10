exports.seed = async function (knex) {

    await knex('ref_userRoles').truncate();
    await knex('ref_userRoles').insert([
        { roleName: 'SuperAdmin', description: 'Has full access to the system, including user and role management.' },
        { roleName: 'Admin', description: 'Has access to manage users and system settings, but not role management.' },
        { roleName: 'Moderator', description: 'Can moderate content and manage community interactions.' },
        { roleName: 'Analyst', description: 'Can view and analyze system data but has no administrative privileges.' },
        { roleName: 'Member', description: 'Standard user with access to basic features of the system.' },
        { roleName: 'AppManager', description: 'Manages app configurations and settings, with limited user management access.' }
    ]);
};
