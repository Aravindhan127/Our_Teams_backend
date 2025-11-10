
module.exports = (sequelize, DataTypes) => {
    const RolePermission = sequelize.define(
        'RolePermission',
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            roleId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'ref_userRoles',
                    key: 'roleId',
                },
                onDelete: 'CASCADE',
            },
            permissionId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'ref_permissions',
                    key: 'permissionId',
                },
                onDelete: 'CASCADE',
            },
            isActive: {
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
            tableName: 'ref_rolePermissions',
        }
    );

    RolePermission.associate = function (models) {
        RolePermission.belongsTo(models.UserRole, { foreignKey: 'roleId' });
        RolePermission.belongsTo(models.Permission, { foreignKey: 'permissionId' });
    };

    return RolePermission;
};
