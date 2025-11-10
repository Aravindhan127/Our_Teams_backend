module.exports = (sequelize, DataTypes) => {
    const UserAssociation = sequelize.define(
        'UserAssociation',
        {
            seqId: {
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
            instUserId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            status: {
                type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
                defaultValue: "pending",
            },
            chapterId: {
                type: DataTypes.INTEGER,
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
            tableName: 'userAssociations',
        }
    );

    UserAssociation.associate = function (models) {
        UserAssociation.belongsTo(models.AppUser, {
            foreignKey: 'personId',
            as: 'appUser',
        });
        UserAssociation.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetail',
        });
        UserAssociation.belongsTo(models.InstOrgUser, {
            foreignKey: 'instUserId',
            as: 'orgUser',
        });
        UserAssociation.belongsTo(models.InstCollegeUser, {
            foreignKey: 'instUserId',
            as: 'collegeUser',
        });
    };

    return UserAssociation;
};
