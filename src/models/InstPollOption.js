module.exports = (sequelize, DataTypes) => {
    const InstPollOption = sequelize.define(
        'InstPollOption',
        {
            pollOptionId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            loungeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            optionTag: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            votesCount: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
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
            tableName: 'inst_pollOptions',
        }
    );

    InstPollOption.associate = function (models) {
        InstPollOption.belongsTo(models.InstLounge, {
            foreignKey: 'loungeId',
            as: 'lounge'
        });
    };

    return InstPollOption;
};
