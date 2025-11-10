module.exports = (sequelize, DataTypes) => {
    const moment = require('moment');

    const InstUserInvitation = sequelize.define(
        'InstUserInvitation',
        {
            invitationId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            firstName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            lastName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            userEmail: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            tableName: 'inst_userInvitations',
        }
    );

    return InstUserInvitation;
};
