module.exports = (sequelize, DataTypes) => {
    const InstFilterType = sequelize.define(
        'InstFilterType',
        {
            filterId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            filterCategory: {
                type: DataTypes.ENUM('job', 'company'),
                allowNull: false,
            },
            filterValue: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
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
            tableName: 'inst_filterTypes',
        }
    );

    return InstFilterType;
};
