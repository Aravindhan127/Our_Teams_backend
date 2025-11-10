module.exports = (sequelize, DataTypes) => {
    const InstUserEmployment = sequelize.define(
        'InstUserEmployment',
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
            jobTitle: {
                type: DataTypes.STRING(50),
                allowNull: false,
                index: true,
            },
            companyName: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            companyUrl: {
                type: DataTypes.STRING(),
                allowNull: true,
            },
            startDate: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            endDate: {
                type: DataTypes.DATE,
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
            tableName: 'inst_userEmployments',
            timestamps: true,
        }
    );

    return InstUserEmployment;
};
