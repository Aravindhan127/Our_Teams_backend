module.exports = (sequelize, DataTypes) => {
    const OrgAdmin = sequelize.define(
        'OrgAdmin',
        {
            orgAdminId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'OrgDetail',
                    key: 'id',
                },
            },
            firstName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            lastName: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            userEmail: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
            },
            password: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            roleId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            isMailAllowed: {
                type: DataTypes.BOOLEAN,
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
            tableName: 'orgAdmins',
        }
    );

    OrgAdmin.associate = function (models) {
        OrgAdmin.belongsTo(models.OrgDetail, { foreignKey: 'orgId', as: "orgDetails" });
        OrgAdmin.belongsTo(models.UserRole, { foreignKey: 'roleId', as: 'roles' });
    };

    return OrgAdmin;
};
