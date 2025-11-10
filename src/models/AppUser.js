module.exports = (sequelize, DataTypes) => {
    const AppUser = sequelize.define(
        'AppUser',
        {
            personId: {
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
                allowNull: true,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            countryCd: {
                type: DataTypes.STRING(10),
                allowNull: true,
            },
            mobileNumber: {
                type: DataTypes.STRING(10),
                allowNull: true,
            },
            whatsApp: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            linkedinUrl: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            city: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            state: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            country: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            linkedinProfileUrl: {
                type: DataTypes.STRING(),
                allowNull: true
            },
            linkedinSocialId: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            profileUrl: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            dateOfBirth: {
                type: DataTypes.DATEONLY,
                allowNull: true
            },
            isUserOnline: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            tableName: 'appUsers',
        }
    );

    const { uploadDir } = require('../constant');
    AppUser.prototype.appendBasePath = function (req) {
        const baseUrl = `${process.env.BASE_URL}${uploadDir.UPLOAD_DIR}/`;
        const values = { ...this.get() };
        if (values.profileUrl) {
            values.profileUrl = `${baseUrl}/${values.profileUrl}`;
        }

        return values;
    };

    return AppUser;
};
