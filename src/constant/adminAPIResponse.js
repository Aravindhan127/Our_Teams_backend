
exports.adminAPIResponse = {
    INTERNAL_SERVER_ERROR: "Something went wrong !",
    INCORRECT_EMAIL: "Incorrect Email Id",
    INCORRECT_PASSWORD: "Incorrect Password",
    GET_DATA_SUCCESS: "Fetch data successfully",
    UPDATE_DATA_SUCCESS: "Update data successfully",
    RUN_MIGRATIONS: "Run migrations successfully",
    UNSUBSCRIBE_USER_EMAIL: "you will no longer receive emails from ",

    colgDegree: {
        DEGREE_EXIST: "Degree name already exist, please choose another one!",
        COLG_DEGREE_ADDED_SUCCESS: "Degree name has been added successfully !",
        INVALID_DEGREE_ID: "Invalid degreeId",
        COLG_DEGREE_UPDATED_SUCCESS: "Degree data has been updated successfully !",
        FETCH_DEGREE_LIST: "Fetch degree list successfully!"
    },

    notification: {
        FETCH_DATA: "Fetch data successfully",
        NOTIFICATION_READ: "All notification has been read successfully"
    },

    documents: {
        UPDATE_DATA: "Update data successfully",
        GET_DATA: "Get data successfully"
    },

    rolePermission: {
        CREATE_ROLE: "Role data has been added successfully",
        EDIT_ROLE: "Role data has been updated successfully",
        FETCH_LIST: "Fetch data successfully",
        ROLE_ASSIGNED_TO_ADMIN: "This role is currently assigned to an admin and cannot be deleted. Please reassign or remove the admin before proceeding",
        ROLE_NOT_FOUND: "Invalid roleId",
        ROLE_DELETED: "Role deleted successfully",
        PERMISSION_LIMIT: "Atleast one permission is required",
        ROLE_NAME_EXIST: "Role name already exist, please choose another one!",
    },

    colgDepartment: {
        DEPARTMENT_EXIST: "Department name already exist, please choose another one!",
        COLG_DEPARTMENT_ADDED_SUCCESS: "Department name has been added successfully !",
        INVALID_DEPARTMENT_ID: "Invalid DepartmentId",
        COLG_DEPARTMENT_UPDATED_SUCCESS: "Department data has been updated successfully !",
        FETCH_DEPARTMENT_LIST: "Fetch Department list successfully!",
    },

    college: {
        ADD_COLLEGE_SUCCESS: "College data add successfully !",
        LOGO_FILE_REQUIRED: "Logo file is required.",
        BRANDING_FILE_REQUIRED: "Branding file is required.",
        EMAIL_ADDRESS_IS_TAKEN: "Email address is taken. Please choose another",
        DATABASE_IS_USED: "This database is already associated with another college or organization",
        PLEASE_UPLOAD_LOGO_FILE: "Please upload Logo file",
        PLEASE_UPLOAD_BRANDING_FILE: "Please upload branding file",
        COLLEGE_NOT_FOUND: "College not found",
        EDIT_COLLEGE_SUCCESS: "College data edit successfully !",
        COLLEGE_ID_INVALID: "Invalid college Id",
        COLLEGE_ACTIVATED: "College has been activated successfully",
        COLLEGE_DEACTIVATED: "College has been deactivated successfully",
        GET_COLLEGE_DATA: "Fetch college data successfully",
        COLLEGES_RETRIEVED: "Fetch College list successfully !"
    },

    auth: {
        LOGIN_ADMIN_SUCCESS: "Succes! You’re now logged in and ready to go!",
        FETCH_ADMIN_PROFILE_DETAILS: "Admin data fetch successfully !",
        FORGOT_PASSWORD_OTP_SEND(email) {
            return "We have just sent you One Time Password on your registered email - " + email;
        },
        FORGOT_PASSWORD_OTP_VERIFIED_SUCCESS: "Success! Your OTP has been verified!",
        PASSWORD_UPDATED_SUCCESS: "Password Updated successfully!",
        FETCH_DASHBOARD_DATA: "Fetch dashboard data successfully!",
        INCORRECT_EMAIL: "Incorrect Email Id",
        INCORRECT_PASSWORD: "Incorrect Password",
        DO_OTP_VERIFICATION: "Please do OTP verification first!",
        INCORRECT_OTP: "Please request a new one to continue!",
    },

    subAdmin: {
        EMAIL_ADDRESS_IS_TAKEN: "Email address is taken. Please choose another",

    },

    org: {
        ORG_ADDED_SUCCESSFULLY: "Organisation has been added successfully !",
        ACCEPT_ORG: "You have successfully accepted the organization's request!",
        REJECT_ORG: "You have successfully rejected the organization's request.",
        LOGO_FILE_IS_REQUIRED: "Logo file is required.",
        BRANDING_FILE_IS_REQUIRED: "Branding file is required.",
        EMAIL_ADDRESS_IS_TAKEN: "Email address is taken. Please choose another",
        UPLOAD_LOGO_FILE: "Please upload Logo file",
        UPLOAD_BRANDING_FILE: "Please upload branding file",
        ORG_NOT_FOUND: "Organisation not found",
        INVALID_ORG_ID: "Invalid organisation Id",
        UPDATE_ORG_SUCCESS: "Update Organisation data successfully !",
        FETCH_ORGs_DATA: "Fetch Organisations data successfully",
        FETCH_ORG_DATA: "Fetch Organisation data successfully",
        ORG_ACTIVATED: "Organisation has been activated successfully",
        ORG_DEACTIVATED: "Organisation has been deactivated successfully",
    }
}