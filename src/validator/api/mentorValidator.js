const Joi = require('joi');

const mentorValidator = {
    createOrUpdateValidationSchema: {
        body: Joi.object({
            jobTitle: Joi.string().required(),
            companyName: Joi.string().required(),
            industry: Joi.string().optional(),
            yearOfExperience: Joi.number().integer().min(0).optional(),
            educationBackground: Joi.string().optional(),
            areaOfMentoring: Joi.string().optional(),
            skills: Joi.string().optional(),
            achievements: Joi.string().optional(),
            prefferedOfMentee: Joi.string().optional(),
            prefferedTopic: Joi.string().optional(),
            mentoringMode: Joi.string().valid('online', 'offline', 'both').optional(),
            availability: Joi.string().optional(),

            isAlreadyMentor: Joi.boolean().optional(),
            descExperience: Joi.string().optional(),
        }),
    },
};

module.exports = mentorValidator;
