module.exports = (sequelize, DataTypes) => {
    const InstOrgChapter = sequelize.define(
        'InstOrgChapter',
        {
            chapterId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            chapterName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            location: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            yearEstablished: {
                type: DataTypes.STRING(5),
                allowNull: true,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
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
            tableName: 'inst_orgChapters',
        }
    );

    return InstOrgChapter;
};
