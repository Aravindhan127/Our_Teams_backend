module.exports = (sequelize, DataTypes) => {
    const InstUserDeviceToken = sequelize.define(
        'InstUserDeviceToken',
        {
            deviceTokenId: {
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
                allowNull: false,
                index: true,
            },
            deviceToken: {
                type: DataTypes.STRING(50),
                allowNull: true,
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
            tableName: 'inst_userDeviceTokens',
            timestamps: true,
        }
    );

    InstUserDeviceToken.associate = function (models) {
        InstUserDeviceToken.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetails',
        });

        InstUserDeviceToken.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });
    };

    return InstUserDeviceToken;
};
