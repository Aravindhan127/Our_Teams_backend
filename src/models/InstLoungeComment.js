module.exports = (sequelize, DataTypes) => {
    const InstLoungeComment = sequelize.define(
        'InstLoungeComment',
        {
            longueCommentId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            loungeId: {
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
            isAddedByAdmin: {
                type: DataTypes.BOOLEAN,
                default: false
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
            tableName: 'inst_loungeComments',
        }
    );

    InstLoungeComment.associate = function (models) {
        InstLoungeComment.belongsTo(models.InstLounge, {
            foreignKey: 'loungeId',
            as: 'lounge',
        });

        InstLoungeComment.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstLoungeComment.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });

        InstLoungeComment.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetails',
        });
    };

    return InstLoungeComment;
};
