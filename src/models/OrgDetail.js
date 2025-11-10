module.exports = (sequelize, DataTypes) => {
    const OrgDetail = sequelize.define(
        'OrgDetail',
        {
            orgId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            orgType: {
                type: DataTypes.ENUM('college', 'organisation'),
                allowNull: false,
            },
            contactNumber: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            orgCode: {
                type: DataTypes.INTEGER(10),
                allowNull: true,
            },
            orgName: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            orgEmail: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
            },
            websiteUrl: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            streetAddress: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            state: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            city: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            country: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            postalCode: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            logo: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            databaseName: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            adminFirstName: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            adminLastName: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            adminPhone: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            totalAlumniCount: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            isApproved: {
                type: DataTypes.BOOLEAN,
                default: false,
            },
            isRejected: {
                type: DataTypes.BOOLEAN,
                default: false,
            },
            yearEstablished: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            linkedInUrl: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            twitterUrl: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            isExternalDbExist: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                allowNull: false,
            },
            dbHostName: {
                type: DataTypes.STRING(255),
                defaultValue: null,
                allowNull: true,
            },
            dbUserName: {
                type: DataTypes.STRING(255),
                defaultValue: null,
                allowNull: true,
            },
            dbPassword: {
                type: DataTypes.STRING(255),
                defaultValue: null,
                allowNull: true,
            },
            facebookUrl: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            rejectNotes: {
                type: DataTypes.STRING(500),
                allowNull: true,
            },
            instagramUrl: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            additionalComments: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            submittedBy: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            currentPlatform: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            preferredFeatures: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            integrationNeeds: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            brandingFile: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            isDataPrivacyAgreement: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                allowNull: false,
            },
            isTermsAndConditions: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                allowNull: false,
            },
            isActiveAlumniAssociations: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                allowNull: false,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            isCompletedProfile: {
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
            },
        },
        {
            tableName: 'orgDetails',
            timestamps: true,
        }
    );

    OrgDetail.associate = function (models) {

        OrgDetail.hasMany(models.InstCollegeDepartment, {
            foreignKey: 'orgId',
            as: 'collegePrograms',
        });

    };

    return OrgDetail;
};
