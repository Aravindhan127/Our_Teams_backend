
module.exports = (sequelize, DataTypes) => {
    const InstFollowLounge = sequelize.define(
        'InstFollowLounge',
        {
            longueFollowId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            loungeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            isAddedByAdmin: {
                type: DataTypes.BOOLEAN,
                default: false
            },
            personId: {
                type: DataTypes.INTEGER,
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
            tableName: 'inst_followLounges',
        }
    );

    InstFollowLounge.associate = function (models) {
        InstFollowLounge.belongsTo(models.InstLounge, {
            foreignKey: 'loungeId',
            as: 'lounge',
        });

        InstFollowLounge.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstFollowLounge.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });
    };

    return InstFollowLounge;
};
