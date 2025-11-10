
module.exports = (sequelize, DataTypes) => {
    const UserRole = sequelize.define(
        'UserRole',
        {
            roleId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            roleName: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            description: {
                type: DataTypes.TEXT,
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
            tableName: 'ref_userRoles',
        }
    );

    UserRole.associate = function (models) {
        UserRole.hasMany(models.RolePermission, { foreignKey: 'roleId', as: 'rolePermissions' });
    };

    return UserRole;
};
