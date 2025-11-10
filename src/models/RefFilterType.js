module.exports = (sequelize, DataTypes) => {
    const RefFilterType = sequelize.define(
        'RefFilterType',
        {
            filterId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            filterCategory: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            filterValue: {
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
            tableName: 'ref_filterTypes',
        }
    );

    return RefFilterType;
};
