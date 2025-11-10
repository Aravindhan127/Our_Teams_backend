module.exports = (sequelize, DataTypes) => {
    const InstPollOptionVote = sequelize.define(
        'InstPollOptionVote',
        {
            pollOptionVoteId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            pollOptionId: {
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
            tableName: 'inst_pollOptionVotes',
        }
    );

    InstPollOptionVote.associate = function (models) {
        InstPollOptionVote.belongsTo(models.InstCollegeUser, {
            foreignKey: 'personId',
            as: 'collegeUser',
        });

        InstPollOptionVote.belongsTo(models.InstOrgUser, {
            foreignKey: 'personId',
            as: 'orgUser',
        });

    };

    return InstPollOptionVote;
};
