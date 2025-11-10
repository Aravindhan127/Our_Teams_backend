module.exports = (sequelize, DataTypes) => {
    const InstEventSchedule = sequelize.define(
        'InstEventSchedule',
        {
            eventScheduleId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            eventDate: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            startTime: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            endTime: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            eventId: {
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
            tableName: 'inst_eventSchedules',
        }
    );

    InstEventSchedule.associate = function (models) {
        InstEventSchedule.belongsTo(models.InstOrgEvent, {
            foreignKey: 'eventId',
            as: 'event',
        });
    };

    return InstEventSchedule;
};
