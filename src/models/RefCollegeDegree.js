
module.exports = (sequelize, DataTypes) => {
    const RefCollegeDegree = sequelize.define(
        'RefCollegeDegree',
        {
            degreeId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            degreeName: {
                type: DataTypes.STRING(100),
                allowNull: false,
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
            tableName: 'ref_collegeDegrees',
        }
    );

    return RefCollegeDegree;
};
