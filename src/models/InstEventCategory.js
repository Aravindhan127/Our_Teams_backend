module.exports = (sequelize, DataTypes) => {
    const InstEventCategory = sequelize.define(
        'InstEventCategory',
        {
            categoryId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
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
            tableName: 'inst_eventCategories',
        }
    );

    InstEventCategory.associate = function (models) {
        InstEventCategory.belongsTo(models.InstEventTicket, {
            foreignKey: 'categoryId',
            as: 'ticketCategory',
        });
    };

    return InstEventCategory;
};
