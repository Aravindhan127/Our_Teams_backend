module.exports = (sequelize, DataTypes) => {
    const InstNewsLetterComment = sequelize.define(
        'InstNewsLetterComment',
        {
            newsCommentId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            newsletterId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            comment: {
                type: DataTypes.STRING(400),
                allowNull: false,
            },
            personId: {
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
            tableName: 'inst_newsLetterComments',
        }
    );
    InstNewsLetterComment.associate = function (models) {
        InstNewsLetterComment.belongsTo(models.InstNewsLetter, {
            foreignKey: 'newsletterId',
            as: 'newsLetter',
        });

        InstNewsLetterComment.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstNewsLetterComment.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });

        InstNewsLetterComment.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetails',
        });
    };

    return InstNewsLetterComment;
};
