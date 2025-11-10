module.exports = (sequelize, DataTypes) => {
    const InstOrgUser = sequelize.define(
        'InstOrgUser',
        {
            userSeqId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            firstName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            lastName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            profileBio: {
                type: DataTypes.STRING(300),
                allowNull: true,
            },
            chapterId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            job: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            company: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            companyUrl: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            status: {
                type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
                defaultValue: "pending",
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            profileUrl: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            rejectReason: {
                type: DataTypes.STRING(),
                allowNull: true,
            },
            dateOfBirth: {
                type: DataTypes.DATEONLY,
                allowNull: true,
            },
            isMailAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isMsgNotificationAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isEventNotificationAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isNewsNotificationAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isPostNotificationAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isNetworkNotificationAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isMailPrivate: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            isUserInvited: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            isMobilePrivate: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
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
            tableName: 'inst_orgUsers',
        }
    );

    InstOrgUser.associate = function (models) {
        InstOrgUser.belongsTo(models.AppUser, {
            foreignKey: 'personId',
            as: 'appUser',
        });

        InstOrgUser.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetail',
        });

        InstOrgUser.belongsTo(models.InstOrgChapter, {
            foreignKey: 'chapterId',
            as: 'chapterData',
        });
    };

    return InstOrgUser;
};
