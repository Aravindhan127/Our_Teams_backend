module.exports = (sequelize, DataTypes) => {

    const AppUserTemp = sequelize.define(
        'AppUserTemp',
        {
            personId: {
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
            password: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            linkedinProfileUrl: {
                type: DataTypes.STRING(),
                allowNull: true
            },
            linkedinSocialId: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            dateOfBirth: {
                type: DataTypes.DATE,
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
            tableName: 'appUsers_temp',
        }
    );

    return AppUserTemp;
};
