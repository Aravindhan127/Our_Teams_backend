module.exports = (sequelize, DataTypes) => {
    const InstCollegeDegree = sequelize.define(
        'InstCollegeDegree',
        {
            degreeId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            deptId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            degreeName: {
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
            tableName: 'inst_collegeDegrees',
            timestamps: true,
        }
    );

    return InstCollegeDegree;
};
