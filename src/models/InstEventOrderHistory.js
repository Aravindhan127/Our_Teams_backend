module.exports = (sequelize, DataTypes) => {
    const InstEventOrderHistory = sequelize.define(
        'InstEventOrderHistory',
        {
            eventOrderId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            eventId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            orderBy: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            totalAmount: {
                type: DataTypes.DECIMAL(10, 2),
                defaultsTo: 0
            },
            discountAmount: {
                type: DataTypes.DECIMAL(10, 2),
                defaultsTo: 0
            },
            netAmount: {
                type: DataTypes.DECIMAL(10, 2),
                defaultsTo: 0
            },
            isOrderByAdmin: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            status: {
                type: DataTypes.STRING,
                defaultsTo: 'inProgress',
                isIn: ['inProgress', 'completed', 'failed']
            },
            paymentType: {
                type: DataTypes.STRING,
                defaultsTo: 'stripe',
                isIn: ['stripe', 'razorpay', 'paypal']
            },
            transactionId: {
                type: DataTypes.STRING,
                allowNull: true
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
            tableName: 'inst_eventOrderHistories',
        }
    );

    InstEventOrderHistory.associate = function (models) {
        InstEventOrderHistory.belongsTo(models.InstOrgEvent, {
            foreignKey: 'eventId',
            as: 'event',
        });

        InstEventOrderHistory.belongsTo(models.InstCollegeUser, {
            foreignKey: 'orderBy',
            as: 'collegeUser',
        });

        InstEventOrderHistory.belongsTo(models.InstOrgUser, {
            foreignKey: 'orderBy',
            as: 'orgUser',
        });
    };

    return InstEventOrderHistory;
};
