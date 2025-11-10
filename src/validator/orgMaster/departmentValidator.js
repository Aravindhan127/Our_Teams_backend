const Joi = require('joi');

const departmentValidator = {
    createDepartmentValidator: {
        body: Joi.object({
            name: Joi.string().required(),
        }),
    },

    editDepartmentValidator: {
        body: Joi.object({
            name: Joi.string().required(),
            deptId: Joi.number().required(),
        }),
    },

    deleteDepartmentValidator: {
        query: Joi.object({
            deptId: Joi.number().required(),
        }),
    }

}

module.exports = departmentValidator;