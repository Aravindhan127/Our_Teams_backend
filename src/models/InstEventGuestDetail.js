module.exports = (sequelize, DataTypes) => {
    const InstEventGuestDetail = sequelize.define(
        'InstEventGuestDetail',
        {
            eventGuestId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            eventId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            ticketId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: true,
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
                allowNull: true,
            },
            phone: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            companyName: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            phoneCountry: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            jobTitle: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            qrCode: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            qrCodeImage: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            isAddedByAdmin: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            isGuestQrScanned: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },
            addedBy: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: false,
            },
            eventOrderId: {
                type: DataTypes.INTEGER,
                defaultsTo: 0
            },
            ticketPrice: {
                type: DataTypes.DECIMAL(10, 2),
                defaultsTo: 0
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
            tableName: 'inst_eventGuestDetails',
        }
    );

    InstEventGuestDetail.associate = function (models) {
        InstEventGuestDetail.belongsTo(models.InstOrgEvent, {
            foreignKey: 'eventId',
            as: 'event',
        });

        InstEventGuestDetail.belongsTo(models.InstEventTicket, {
            foreignKey: 'ticketId',
            as: 'ticket',
        });


        InstEventGuestDetail.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstEventGuestDetail.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });
        InstEventGuestDetail.belongsTo(models.InstCollegeUser, {
            foreignKey: 'addedBy',
            as: 'addedByCollegeUser',
        });

        InstEventGuestDetail.belongsTo(models.InstOrgUser, {
            foreignKey: 'addedBy',
            as: 'addedByOrgUser',
        });
    };

    return InstEventGuestDetail;
};