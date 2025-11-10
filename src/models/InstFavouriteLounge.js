module.exports = (sequelize, DataTypes) => {
    const InstFavouriteLounge = sequelize.define(
        'InstFavouriteLounge',
        {
            favoriteLoungeId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            loungeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            isAddedByAdmin: {
                type: DataTypes.BOOLEAN,
                default: false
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
            tableName: 'inst_favouriteLounges',
        }
    );

    InstFavouriteLounge.associate = function (models) {
        InstFavouriteLounge.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstFavouriteLounge.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });

        InstFavouriteLounge.belongsTo(models.InstLounge, {
            foreignKey: 'loungeId',
            as: 'lounge',
        });

        InstFavouriteLounge.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetail',
        });
    };

    return InstFavouriteLounge;
};
