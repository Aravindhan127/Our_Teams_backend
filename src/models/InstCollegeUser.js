module.exports = (sequelize, DataTypes) => {
    const InstCollegeUser = sequelize.define(
        'InstCollegeUser',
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
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            chapterId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            firstName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            lastName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            userType: {
                type: DataTypes.ENUM('student', 'faculty', 'alum'),
                allowNull: false,
            },
            studentId: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            employeeId: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            deptId: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            isMailAllowed: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            degreeId: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            passoutYear: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            profileBio: {
                type: DataTypes.STRING(300),
                allowNull: true,
            },
            enrollDt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            status: {
                type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
                defaultValue: "pending",
            },
            currentStatus: {
                type: DataTypes.ENUM('employee', 'higherStudy', 'entrepreneur'),
                allowNull: true,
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
            tableName: 'inst_collegeUsers',
        }
    );

    InstCollegeUser.associate = function (models) {
        InstCollegeUser.belongsTo(models.AppUser, {
            foreignKey: 'personId',
            as: 'appUser',
        });

        InstCollegeUser.hasMany(models.InstUserEmployment, {
            foreignKey: 'personId',
            as: 'employments',
        });

        InstCollegeUser.hasMany(models.InstUserEducation, {
            foreignKey: 'personId',
            as: 'educations',
        });

        InstCollegeUser.belongsTo(models.InstCollegeDegree, {
            foreignKey: 'degreeId',
            as: 'degree',
        });

        InstCollegeUser.belongsTo(models.InstCollegeDepartment, {
            foreignKey: 'deptId',
            as: 'department',
        });

        InstCollegeUser.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetail',
        });

        InstCollegeUser.belongsTo(models.InstOrgChapter, {
            foreignKey: 'chapterId',
            as: 'chapterData',
        });
    };

    return InstCollegeUser;
};
