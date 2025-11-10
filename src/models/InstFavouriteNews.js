const { RefFilterLocation } = require('./RefFilterLocation');
module.exports = (sequelize, DataTypes) => {
    const InstFavouriteNews = sequelize.define(
        'InstFavouriteNews',
        {
            favoriteNewsId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            newsId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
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
            tableName: 'inst_favouriteNews',
        }
    );
    InstFavouriteNews.associate = function (models) {
        InstFavouriteNews.belongsTo(models.AppUser, {
            foreignKey: 'personId',
            as: 'appUser',
        });

        InstFavouriteNews.belongsTo(models.InstNewsLetter, {
            foreignKey: 'newsId',
            as: 'newsLetter',
        });

        InstFavouriteNews.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetail',
        });
    };

    return InstFavouriteNews;
};
