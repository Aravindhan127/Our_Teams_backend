module.exports = (sequelize, DataTypes) => {
    const InstLounge = sequelize.define(
        'InstLounge',
        {
            loungeId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            title: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            pollQuestion: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            noOfComments: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            longueType: {
                type: DataTypes.STRING,
                validate: {
                    isIn: [['poll', 'post']],
                },
                allowNull: false,
            },
            isPollAllowMultipleAns: {
                type: DataTypes.BOOLEAN,
                default: false
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING,
                allowNull: false,
                validate: {
                    isIn: [['pending', 'closed', 'approved', 'rejected']],
                },
                defaultValue: 'pending',
            },
            rejectReason: {
                type: DataTypes.STRING,
                allowNull: true
            },
            isCreatedByAdmin: {
                type: DataTypes.BOOLEAN,
                default: false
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
            tableName: 'inst_lounges',
        }
    );

    InstLounge.associate = function (models) {
        InstLounge.hasMany(models.InstLoungeMedia, {
            foreignKey: 'loungeId',
            as: 'media'
        });

        InstLounge.hasMany(models.InstPollOption, {
            foreignKey: 'loungeId',
            as: 'options'
        });

        InstLounge.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstLounge.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });

        InstLounge.hasMany(models.InstFavouriteLounge, {
            foreignKey: 'loungeId',
            as: 'favouriteLounge',
        });

    };

    return InstLounge;
};
