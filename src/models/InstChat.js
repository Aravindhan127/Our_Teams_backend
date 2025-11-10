module.exports = (sequelize, DataTypes) => {
    const InstChat = sequelize.define(
        'InstChat',
        {
            msgId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            senderId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            receiverId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            message: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            msgType: {
                type: DataTypes.ENUM('text', 'image', 'audio', 'video'),
                allowNull: false,
            },
            mediaUrl: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            isReadByReceiver: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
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
            tableName: 'inst_chats',
        }
    );

    InstChat.associate = function (models) {
        InstChat.belongsTo(models.AppUser, {
            foreignKey: 'senderId',
            as: 'sender',
        });

        InstChat.belongsTo(models.AppUser, {
            foreignKey: 'receiverId',
            as: 'receiver',
        });

        InstChat.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'organization',
        });
    };

    return InstChat;
};
