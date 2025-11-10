const Joi = require('joi');

const orgDetailValidator = {
    createOrgDetailsValidator: {
        body: Joi.object({
            isExternalDbExist: Joi.boolean().optional().allow(null),
            dbHostName: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),
            dbUserName: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),
            databaseName: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),
            dbPassword: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),

            orgName: Joi.string().max(255).required(),
            orgEmail: Joi.string().email().required(),
            streetAddress: Joi.string().max(255).optional().allow(null),
            state: Joi.string().max(50).optional().allow(null),
            city: Joi.string().max(50).optional().allow(null),
            country: Joi.string().max(50).optional().allow(null),
            postalCode: Joi.string().max(255).optional().allow(null),
            websiteUrl: Joi.string().max(255).optional().allow(null),
            contactNumber: Joi.string().max(255).optional().allow(null),
            adminFirstName: Joi.string().max(255).required(),
            adminLastName: Joi.string().max(255).required(),
            adminPhone: Joi.string().max(255).required(),
            totalAlumniCount: Joi.number().optional(),
            yearEstablished: Joi.any().optional().allow(null),
            linkedInUrl: Joi.string().max(255).optional().allow(null),
            twitterUrl: Joi.string().max(255).optional().allow(null),
            facebookUrl: Joi.string().max(255).optional().allow(null),
            instagramUrl: Joi.string().max(255).optional().allow(null),
            additionalComments: Joi.string().max(255).optional().allow(null),
            submittedBy: Joi.string().max(255).optional().allow(null),
            currentPlatform: Joi.string().max(255).optional().allow(null),
            preferredFeatures: Joi.string().max(255).optional().allow(null),
            integrationNeeds: Joi.string().max(255).optional().allow(null),
            isDataPrivacyAgreement: Joi.boolean().optional(),
            isActiveAlumniAssociations: Joi.string().max(255).optional().allow(null),
            isTermsAndConditions: Joi.boolean().optional(),
        }),
    },

    collegeCreateValidator: {
        body: Joi.object({
            orgName: Joi.string().max(255).required(),
            orgEmail: Joi.string().email().required(),
            streetAddress: Joi.string().max(255).optional().allow(null),
            state: Joi.string().max(50).optional().allow(null),
            city: Joi.string().max(50).optional().allow(null),
            country: Joi.string().max(50).optional().allow(null),
            postalCode: Joi.string().max(255).optional().allow(null),
            websiteUrl: Joi.string().max(255).optional().allow(null),
            contactNumber: Joi.string().max(255).optional().allow(null),

            isExternalDbExist: Joi.boolean().optional().allow(null),
            dbHostName: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),
            dbUserName: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),
            databaseName: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),
            dbPassword: Joi.string().max(255).when('isExternalDbExist', {
                is: true,
                then: Joi.required(),
                otherwise: Joi.optional().allow(null),
            }),

            adminFirstName: Joi.string().max(255).required(),
            adminLastName: Joi.string().max(255).required(),
            adminPhone: Joi.string().max(255).required(),
            totalAlumniCount: Joi.number().optional(),

            yearEstablished: Joi.any().optional().allow(null),
            linkedInUrl: Joi.string().max(255).optional().allow(null),
            twitterUrl: Joi.string().max(255).optional().allow(null),
            facebookUrl: Joi.string().max(255).optional().allow(null),
            instagramUrl: Joi.string().max(255).optional().allow(null),
            additionalComments: Joi.string().max(255).optional().allow(null),
            submittedBy: Joi.string().max(255).optional().allow(null),
            currentPlatform: Joi.string().max(255).optional().allow(null),
            preferredFeatures: Joi.string().max(255).optional().allow(null),
            integrationNeeds: Joi.string().max(255).optional().allow(null),
            isDataPrivacyAgreement: Joi.boolean().optional().allow(null),
            isActiveAlumniAssociations: Joi.string().max(255).optional().allow(null),
            isTermsAndConditions: Joi.boolean().optional().allow(null),
            collegePrograms: Joi.array().items(
                Joi.object({
                    programName: Joi.string().required(),
                    programCount: Joi.string().required()
                })
            ).optional(),
        }),
    },

    acceptRejectOrgValidator: {
        body: Joi.object({
            orgId: Joi.number().required(),
            rejectNotes: Joi.string().optional(),
        }),
    },

    editOrgDetailsValidator: {
        body: Joi.object({
            organisationId: Joi.number().required(),
            orgEmail: Joi.string().email().forbidden().messages({
                'any.unknown': 'orgEmail is not editable'
            }),
            orgName: Joi.string().max(255).required(),
            streetAddress: Joi.string().max(255).optional().allow(null),
            state: Joi.string().max(50).optional().allow(null),
            city: Joi.string().max(50).optional().allow(null),
            country: Joi.string().max(50).optional().allow(null),
            postalCode: Joi.string().max(255).optional().allow(null),
            websiteUrl: Joi.string().max(255).optional().allow(null),
            contactNumber: Joi.string().max(255).optional().allow(null),

            adminFirstName: Joi.string().max(255).required(),
            adminLastName: Joi.string().max(255).required(),
            adminPhone: Joi.string().max(255).required(),
            totalAlumniCount: Joi.number().optional(),

            yearEstablished: Joi.any().optional().allow(null),
            linkedInUrl: Joi.string().max(255).optional().allow(null),
            twitterUrl: Joi.string().max(255).optional().allow(null),
            facebookUrl: Joi.string().max(255).optional().allow(null),
            instagramUrl: Joi.string().max(255).optional().allow(null),
            additionalComments: Joi.string().max(255).optional().allow(null),
            submittedBy: Joi.string().max(255).optional().allow(null),
            currentPlatform: Joi.string().max(255).optional().allow(null),
            preferredFeatures: Joi.string().max(255).optional().allow(null),
            integrationNeeds: Joi.string().max(255).optional().allow(null),
            isActiveAlumniAssociations: Joi.string().max(255).optional().allow(null),
            isDataPrivacyAgreement: Joi.boolean().optional(),
            isTermsAndConditions: Joi.boolean().optional(),
        }),
    },

    collegeEditValidator: {
        body: Joi.object({
            collegeId: Joi.number().required(),
            orgEmail: Joi.string().email().forbidden().messages({
                'any.unknown': 'orgEmail is not editable'
            }),
            orgName: Joi.string().max(255).required(),
            streetAddress: Joi.string().max(255).optional().allow(null),
            state: Joi.string().max(50).optional().allow(null),
            city: Joi.string().max(50).optional().allow(null),
            country: Joi.string().max(50).optional().allow(null),
            postalCode: Joi.string().max(255).optional().allow(null),
            websiteUrl: Joi.string().max(255).optional().allow(null),
            contactNumber: Joi.string().max(255).optional().allow(null),
            adminFirstName: Joi.string().max(255).required(),
            adminLastName: Joi.string().max(255).required(),
            adminPhone: Joi.string().max(255).required(),
            totalAlumniCount: Joi.number().optional(),
            yearEstablished: Joi.any().optional().allow(null),
            linkedInUrl: Joi.string().max(255).optional().allow(null),
            twitterUrl: Joi.string().max(255).optional().allow(null),
            facebookUrl: Joi.string().max(255).optional().allow(null),
            instagramUrl: Joi.string().max(255).optional().allow(null),
            additionalComments: Joi.string().max(255).optional().allow(null),
            submittedBy: Joi.string().max(255).optional().allow(null),
            currentPlatform: Joi.string().max(255).optional().allow(null),
            preferredFeatures: Joi.string().max(255).optional().allow(null),
            integrationNeeds: Joi.string().max(255).optional().allow(null),
            isDataPrivacyAgreement: Joi.boolean().optional(),
            isActiveAlumniAssociations: Joi.string().max(255).optional().allow(null),
            isTermsAndConditions: Joi.boolean().optional(),
            collegePrograms: Joi.array().items(
                Joi.object({
                    programName: Joi.string().required(),
                    programCount: Joi.string().required()
                })
            ).optional().default([]),
        }),
    },

    collegeActiveDeactiveValidator: {
        body: Joi.object({
            collegeId: Joi.number().required(),
        })
    },

    getCollegeDetailsValidator: {
        query: Joi.object({
            collegeId: Joi.number().required(),
        })
    },

    organisationActiveDeactiveValidator: {
        body: Joi.object({
            organisationId: Joi.number().required(),
        })
    },

    getOrganisationDetailsValidator: {
        query: Joi.object({
            organisationId: Joi.number().required(),
        })
    }
}

module.exports = orgDetailValidator;