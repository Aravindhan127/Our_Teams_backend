module.exports = (sequelize, DataTypes) => {
    const InstMailCampaign = sequelize.define(
        'InstMailCampaign',
        {
            campaignId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            subject: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            content: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            orgAdminId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            selectedUserIds: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            degreeId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            deptId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            userType: {
                type: DataTypes.ENUM('student', 'faculty', 'alum'),
                allowNull: true,
            },
            passoutYear: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            campaignType: {
                type: DataTypes.STRING,
                isIn: ['inApp', 'mailCampaign', 'pushNotification'],
                allowNull: true,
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
            tableName: 'inst_mailCompaigns',
        }
    );

    InstMailCampaign.associate = function (models) {
        InstMailCampaign.belongsTo(models.OrgDetail, { foreignKey: 'orgId', as: 'organization' });
        InstMailCampaign.belongsTo(models.OrgAdmin, { foreignKey: 'orgAdminId', as: 'adminData' });
    };

    return InstMailCampaign;
};
