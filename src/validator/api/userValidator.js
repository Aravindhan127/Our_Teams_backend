const Joi = require('joi');

const userValidator = {

    userLoginValidationSchema: {
        body: Joi.object({
            loginType: Joi.string().valid('email', 'linkedin').required(),
            userEmail: Joi.string().required(),
            password: Joi.string().when('loginType', {
                is: 'email',
                then: Joi.required(),
                otherwise: Joi.forbidden(),
            }),
            linkedinSocialId: Joi.string().when('loginType', {
                is: 'linkedin',
                then: Joi.required(),
                otherwise: Joi.forbidden(),
            }),
            firstName: Joi.alternatives().try(Joi.string().allow(''), Joi.valid(null)).optional(),
            lastName: Joi.alternatives().try(Joi.string().allow(''), Joi.valid(null)).optional(),

            linkedinProfileUrl: Joi.string().when('loginType', {
                is: 'linkedin',
                then: Joi.optional(),
                otherwise: Joi.forbidden(),
            }),
        }),
    },

    getUserActivitieValidator: {
        query: Joi.object({
            userId: Joi.number().required(),
            page: Joi.number().required(),
        }),
    },

    resendOTPtoSignUpUserValidator: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
        }),
    },

    getProfileDetailsByIdValidator: {
        query: Joi.object({
            personId: Joi.number().required(),
            orgId: Joi.number().required(),
        }),
    },

    userRegisterValidationSchema: {
        body: Joi.object({
            orgId: Joi.number().required(),
            userEmail: Joi.string().email().required(),
            dateOfBirth: Joi.string().required(),
            password: Joi.string().required(),
            firstName: Joi.string().required(),
            lastName: Joi.string().required(),
        }),
    },

    getCommonDataValidator: {
        query: Joi.object({
            search: Joi.string().optional(),
            listType: Joi.string().valid('degree', 'department').required(),
            deptId: Joi.number().optional(),
        }),
    },

    getCommonListValidator: {
        query: Joi.object({
            search: Joi.string().optional(),
            country: Joi.string().optional(),
            state: Joi.string().optional(),
            isFilterData: Joi.boolean().default(false),
            listType: Joi.string().valid(
                'city',
                'state',
                'country',
                'job',
                'passoutYear',
                'company'
            ).required(),
        }),
    },

    checkIsUserExist: {
        query: Joi.object({
            orgId: Joi.number().required(),
        }),
    },

    userOrganisationRegisterValidator: {
        body: Joi.object({
            orgId: Joi.number().required(),
            cityName: Joi.string().optional(),
            countryName: Joi.string().optional(),
            isProfileRemove: Joi.boolean().default(false),
            chapterId: Joi.alternatives().try(Joi.number(), Joi.string().allow(''), Joi.valid(null)).optional(),
            dateOfBirth: Joi.string().optional(),
            firstName: Joi.string().optional(),
            lastName: Joi.string().optional(),
            stateName: Joi.string().optional(),
            jobTitle: Joi.string().required(),
            companyName: Joi.string().required(),
            companyUrl: Joi.string().optional(),
            profileBio: Joi.string().optional(),
            whatsupNumber: Joi.string().optional(),
            countryCd: Joi.string().optional(),
            linkedinUrl: Joi.string().optional(),
        }),
    },

    userOrganisationCodeExistValidator: {
        query: Joi.object({
            orgCode: Joi.string().required(),
        }),
    },

    userCollegeRegisterValidator: {
        body: Joi.object({
            orgId: Joi.number().integer().required(),
            userType: Joi.string().valid('student', 'faculty', 'alum').required(),
            studentId: Joi.string().optional(),
            isProfileRemove: Joi.boolean().default(false),
            employeeId: Joi.string().optional(),
            currentStatus: Joi.string().valid('employee', 'higherStudy', 'entrepreneur').optional(),
            passoutYear: Joi.number().integer().optional(),
            degreeId: Joi.number().required(),
            deptId: Joi.number().required(),
            chapterId: Joi.alternatives().try(Joi.number(), Joi.string().allow(''), Joi.valid(null)).optional(),
            enrollDt: Joi.date().optional(),

            profileBio: Joi.string().optional(),
            whatsupNumber: Joi.string().optional(),
            countryCd: Joi.string().optional(),
            linkedinUrl: Joi.string().optional(),

            cityName: Joi.string().optional(),
            countryName: Joi.string().optional(),
            dateOfBirth: Joi.string().optional(),
            firstName: Joi.string().optional(),
            lastName: Joi.string().optional(),
            stateName: Joi.string().optional(),

            // Employment
            employments: Joi.array().items(
                Joi.object({
                    cityName: Joi.string().optional(),
                    countryName: Joi.string().optional(),
                    stateName: Joi.string().optional(),
                    jobTitle: Joi.string().required(),
                    companyName: Joi.string().required(),
                    companyUrl: Joi.string().optional(),
                    // endDate: Joi.string().optional(),
                    // startDate: Joi.string().required(),
                })
            ).optional(),

            // educations
            educations: Joi.array().items(
                Joi.object({
                    cityName: Joi.string().optional(),
                    countryName: Joi.string().optional(),
                    stateName: Joi.string().optional(),
                    institutionName: Joi.string().required(),
                    passoutYear: Joi.number().integer().required(),
                    degreeName: Joi.string().required(),
                    passoutYear: Joi.number().optional(),
                })
            ).optional()

        }),
    },

    userSignUpOTPVerifyValidator: {
        body: Joi.object({
            otp: Joi.number().required(),
            orgId: Joi.number().optional()
        }),
    },

    userForgotPasswordValidator: {
        body: Joi.object({
            userEmail: Joi.string().email().required(),
        }),
    },

    userVerifyResetPasswordValidator: {
        body: Joi.object({
            otp: Joi.number().required(),
        }),
    },

    userResetPasswordValidator: {
        body: Joi.object({
            password: Joi.string().required()
        }),
    },
}

module.exports = userValidator;