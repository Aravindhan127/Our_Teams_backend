
module.exports = (sequelize, DataTypes) => {
    const AppAdmin = sequelize.define(
        'AppAdmin',
        {
            appAdminId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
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
                references: {
                    model: 'roles',
                    key: 'roleId',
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
            tableName: 'appAdmins',
        }
    );

    AppAdmin.associate = function (models) {
        AppAdmin.belongsTo(models.UserRole, { foreignKey: 'roleId', as: 'roles' });

    };

    return AppAdmin;
};
