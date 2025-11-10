module.exports = (sequelize, DataTypes) => {
    const InstUserEducation = sequelize.define(
        'InstUserEducation',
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
            institutionName: {
                type: DataTypes.STRING(250),
                allowNull: false,
            },
            degree: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            department: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            city: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            state: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            country: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            passoutYear: {
                type: DataTypes.STRING(4),
                allowNull: true,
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
            tableName: 'inst_userEducations',
            timestamps: true,
        }
    );

    return InstUserEducation;
};
