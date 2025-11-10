
module.exports = (sequelize, DataTypes) => {
    const RefCollegeDepartment = sequelize.define(
        'RefCollegeDepartment',
        {
            deptId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            deptName: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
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
            tableName: 'ref_collegeDepartments',
        }
    );

    return RefCollegeDepartment;
};
