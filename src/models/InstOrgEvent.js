module.exports = (sequelize, DataTypes) => {
    const InstOrgEvent = sequelize.define(
        'InstOrgEvent',
        {
            eventId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            orgAdminId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            startDate: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            endDate: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            isOneDayEvent: {
                type: DataTypes.BOOLEAN,
                defaultsTo: false
            },
            address: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            city: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            state: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            country: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            latitude: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            longitude: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            eventImage: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            privacyPolicyDoc: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            agenda: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            eventUrl: {
                type: DataTypes.STRING,
                allowNull: true
            },
            organiserEmail: {
                type: DataTypes.STRING,
                allowNull: true
            },
            organiserPhone: {
                type: DataTypes.STRING,
                allowNull: true
            },
            organiserPhoneCountryCd: {
                type: DataTypes.STRING,
                allowNull: true
            },
            promoCode: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            maxParticipants: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            isCloseRegistration: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isStripeAllowed: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isRazorpayAllowed: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isPaypalAllowed: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isDiscountInPercentage: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isReusable: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isVirtualEvent: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            zoomUrl: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            discountValue: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            organizeBy: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            expireDate: {
                type: DataTypes.DATE,
                allowNull: true,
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
            tableName: 'inst_orgEvents',
            timestamps: true,
        }
    );

    InstOrgEvent.associate = function (models) {
        InstOrgEvent.hasMany(models.InstEventTicket, {
            foreignKey: 'eventId',
            as: 'tickets'
        });

        InstOrgEvent.hasMany(models.InstEventSchedule, {
            foreignKey: 'eventId',
            as: 'eventSchedule',
        });

        InstOrgEvent.belongsTo(models.OrgDetail, {
            foreignKey: 'orgId',
            as: 'orgDetails',
        });

        InstOrgEvent.hasMany(models.OrgAdmin, {
            foreignKey: 'orgAdminId',
            as: 'orgAdmin',
        });
    };

    return InstOrgEvent;
};