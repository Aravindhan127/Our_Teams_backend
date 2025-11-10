module.exports = (sequelize, DataTypes) => {
    const InstOrgMentor = sequelize.define(
        'InstOrgMentor',
        {
            orgMentorId: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            personId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            orgId: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            jobTitle: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            companyName: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            industry: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            yearOfExperience: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            educationBackground: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            areaOfMentoring: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            skills: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            achievements: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            prefferedOfMentee: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            prefferedTopic: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            mentoringMode: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            availability: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            isAlreadyMentor: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            descExperience: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            status: {
                type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
                defaultsTo: 'pending'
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
            tableName: 'inst_orgMentors',
        }
    );

    return InstOrgMentor;
};
