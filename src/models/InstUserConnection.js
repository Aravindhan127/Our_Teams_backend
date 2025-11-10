module.exports = (sequelize, DataTypes) => {
    const InstUserConnection = sequelize.define(
        'InstUserConnection',
        {
            seqId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            connxPersonId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                index: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            status: {
                type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'blocked'),
                allowNull: false,
                defaultValue: 'pending',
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
            tableName: 'inst_userConnections',
            timestamps: true,
        }
    );

    return InstUserConnection;
};
