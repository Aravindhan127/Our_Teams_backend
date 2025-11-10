module.exports = (sequelize, DataTypes) => {
    const InstEventTicket = sequelize.define(
        'InstEventTicket',
        {
            ticketId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            eventId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            categoryId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            isPaid: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            remainingQuantity: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            price: {
                type: DataTypes.DECIMAL(10, 2),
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
            tableName: 'inst_eventTickets',
        }
    );

    InstEventTicket.associate = function (models) {
        InstEventTicket.belongsTo(models.InstOrgEvent, {
            foreignKey: 'eventId',
            as: 'event',
        });

        InstEventTicket.belongsTo(models.InstEventCategory, {
            foreignKey: 'categoryId',
            as: 'category',
        });
    };

    return InstEventTicket;
};
