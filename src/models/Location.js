module.exports = (sequelize, DataTypes) => {
    const Location = sequelize.define(
        'Location',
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
            tableName: 'locations',
        }
    );

    return Location;
};
