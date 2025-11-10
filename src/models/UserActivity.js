module.exports = (sequelize, DataTypes) => {
    const UserActivity = sequelize.define(
        'UserActivity',
        {
            activityId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            activityType: {
                // type: DataTypes.ENUM('enrolled', 'updateProfile', 'post', 'comment', 'follow', 'report', 'group', 'poll'),
                type: DataTypes.STRING,
                allowNull: true,
            },
            activityTypeIdentifier: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            moduleId: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            moduleType: {
                type: DataTypes.STRING,
                allowNull: true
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
            tableName: 'inst_userActivities',
        }
    );

    return UserActivity;
};
