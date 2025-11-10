module.exports = (sequelize, DataTypes) => {
    const InstLoungeMedia = sequelize.define(
        'InstLoungeMedia',
        {
            loungeMediaId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            loungeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            mediaPath: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            mediaSize: {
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
            tableName: 'inst_loungeMedia',
            timestamps: true,
        }
    );

    InstLoungeMedia.associate = function (models) {
        InstLoungeMedia.belongsTo(models.InstLounge, {
            foreignKey: 'loungeId',
            as: 'lounge',
        });
    };

    return InstLoungeMedia;
};

