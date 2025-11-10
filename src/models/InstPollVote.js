module.exports = (sequelize, DataTypes) => {
    const InstPollVote = sequelize.define(
        'InstPollVote',
        {
            pollVoteId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            pollOptionId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            loungeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: false,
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
            tableName: 'inst_pollVotes',
        }
    );

    InstPollVote.associate = function (models) {
        InstPollVote.belongsTo(models.InstLounge, {
            foreignKey: 'loungeId',
            as: 'lounge'
        });
    };

    return InstPollVote;
};
