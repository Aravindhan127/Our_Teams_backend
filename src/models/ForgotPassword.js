module.exports = (sequelize, DataTypes) => {
    const ForgotPassword = sequelize.define(
        'ForgotPassword',
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            userType: {
                type: DataTypes.STRING,
                allowNull: false,
                validate: {
                    isIn: [['admin', 'user', 'college', 'organisation']],
                },
            },
            passwordResetOtp: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            isResetOtpVerify: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            createdAt: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            }
        },
        {
            tableName: "forgotPasswords",
        }
    );

    ForgotPassword.associate = function (models) {
        // associations can be defined here
    };

    return ForgotPassword;
};
