const { RefFilterLocation } = require('./RefFilterLocation');
module.exports = (sequelize, DataTypes) => {
    const InstFilterLocation = sequelize.define(
        'InstFilterLocation',
        {
            locationId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            city: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            state: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            country: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            orgId: {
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
            tableName: 'inst_filterLocations',
        }
    );

    return InstFilterLocation;
};
