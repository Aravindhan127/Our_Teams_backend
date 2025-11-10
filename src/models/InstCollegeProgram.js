
module.exports = (sequelize, DataTypes) => {
    const InstCollegeProgram = sequelize.define(
        'InstCollegeProgram',
        {
            colgProgramId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            collegeId: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            programName: {
                type: DataTypes.STRING(150),
                allowNull: false,
            },
            programCount: {
                type: DataTypes.STRING(50),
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
            tableName: 'inst_collegePrograms',
        }
    );

    return InstCollegeProgram;
};
