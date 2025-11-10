module.exports = (sequelize, DataTypes) => {
    const InstCollegeDepartment = sequelize.define(
        'InstCollegeDepartment',
        {
            deptId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            deptName: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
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
            tableName: 'inst_collegeDepartments',
            timestamps: true,
        }
    );

    return InstCollegeDepartment;
};
