module.exports = (sequelize, DataTypes) => {
    const InstAdminNotification = sequelize.define(
        'InstAdminNotification',
        {
            notificationId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            orgAdminId: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            notificationType: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            isRead: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                index: true,
            },
            isGeneralNotification: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                index: true,
            },
            notificationIdentifier: {
                type: DataTypes.INTEGER,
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
            tableName: 'inst_adminNotifications',
            timestamps: true,
        }
    );

    return InstAdminNotification;
};
