module.exports = (sequelize, DataTypes) => {
    const RefFilterLocation = sequelize.define(
        'RefFilterLocation',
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
            zipcd: {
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
            tableName: 'ref_filterLocations',
        }
    );

    return RefFilterLocation;
};
