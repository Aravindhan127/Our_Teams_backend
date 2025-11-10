module.exports = (sequelize, DataTypes) => {
    const AppDocument = sequelize.define(
        'AppDocument',
        {
            docsId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            docsType: {
                type: DataTypes.ENUM('privacy', 'terms'),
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
            tableName: 'appDocuments',
        }
    );

    return AppDocument;
};
