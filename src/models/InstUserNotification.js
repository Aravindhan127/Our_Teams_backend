module.exports = (sequelize, DataTypes) => {
    const InstUserNotification = sequelize.define(
        'InstUserNotification',
        {
            notificationId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            senderId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            notificationIdentifier: {
                type: DataTypes.INTEGER,
                allowNull: false,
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
            tableName: 'inst_userNotifications',
            timestamps: true,
        }
    );

    InstUserNotification.associate = function (models) {
        InstUserNotification.belongsTo(models.InstCollegeUser, {
            foreignKey: 'senderId',
            as: 'collegeUser',
        });

        InstUserNotification.belongsTo(models.InstOrgUser, {
            foreignKey: 'senderId',
            as: 'orgUser',
        });
    };

    return InstUserNotification;
};
