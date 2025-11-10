const { uploadDir } = require("../constant");

module.exports = (sequelize, DataTypes) => {
    const InstNewsLetter = sequelize.define(
        'InstNewsLetter',
        {
            newsletterId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            title: {
                type: DataTypes.STRING(350),
                allowNull: false,
            },
            content: {
                type: DataTypes.STRING(),
                allowNull: false,
            },
            newsMediaUrl: {
                type: DataTypes.STRING(150),
                allowNull: false,
            },
            category: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            upload: {
                type: DataTypes.STRING(),
                allowNull: true,
            },
            author: {
                type: DataTypes.STRING(100),
                allowNull: false,
                index: true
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
            tableName: 'inst_newsLetters',
            timestamps: true,
        }
    );

    InstNewsLetter.prototype.appendBasePath = function (req) {
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
        const values = { ...this.get() };
        if (values.newsMediaUrl) {
            values.newsMediaUrl = `${baseUrl}/${values.newsMediaUrl}`;
        }

        return values;
    };

    return InstNewsLetter;
};
