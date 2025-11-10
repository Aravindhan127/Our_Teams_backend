const { RefFilterLocation } = require('./RefFilterLocation');
module.exports = (sequelize, DataTypes) => {
    const InstSaveNews = sequelize.define(
        'InstSaveNews',
        {
            saveNewsId: {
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
            tableName: 'inst_saveNews',
        }
    );
    InstSaveNews.associate = function (models) {
        InstSaveNews.belongsTo(models.AppUser, {
            foreignKey: 'personId',
            as: 'appUser',
        });

        InstSaveNews.belongsTo(models.InstNewsLetter, {
            foreignKey: 'newsId',
            as: 'newsLetter',
        });

        InstSaveNews.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetail',
        });
    };

    return InstSaveNews;
};
