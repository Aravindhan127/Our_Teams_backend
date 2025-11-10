module.exports = (sequelize, DataTypes) => {
    const VerifyCode = sequelize.define(
        'VerifyCode',
        {
            personId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            userType: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            verficationCd: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            resetCd: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            cdVerified: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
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
            tableName: 'verfiyCodes',
        }
    );

    return VerifyCode;
};
