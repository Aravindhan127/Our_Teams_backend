
module.exports = (sequelize, DataTypes) => {
    const Version = sequelize.define(
        'Version',
        {
            versionId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            deviceType: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            version: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            buildNumber: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            tableName: 'versions',
        }
    );

    return Version;
};
