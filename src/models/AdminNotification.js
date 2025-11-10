module.exports = (sequelize, DataTypes) => {
    const AdminNotification = sequelize.define(
        'AdminNotification',
        {
            notificationId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            appAdminId: {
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
            tableName: 'adminNotifications',
            timestamps: true,
        }
    );

    return AdminNotification;
};
