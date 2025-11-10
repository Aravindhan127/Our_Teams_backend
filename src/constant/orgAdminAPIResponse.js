
exports.orgAdminAPIResponse = {
    INTERNAL_SERVER_ERROR: "Something went wrong !",
    INCORRECT_EMAIL: "Incorrect Email Id",
    INCORRECT_PASSWORD: "Incorrect Password",
    FETCH_DASHBOARD_DATA: "Fetch dashboard data successfully !",
    FETCH_DATA: "Fetch data successfully",
    NOTIFICATION_READ: "Every notification has been successfully marked as read",
    NOTIFICATION_IDS_NOT_MATCHED: "Please provide valid notificationIds for selected delete",
    ALL_NOTIFICATION_DELETE: "All notifications deleted successfully",
    SELECTED_NOTIFICATION_DELETE: "Selected notifications deleted successfully.",
    INVALID_NOTIFICATION_ACTION_TYPE: "Invalid actionType provided.",

    auth: {
        LOGIN_ADMIN_SUCCESS: "Succes! You’re now logged in and ready to go!",
        FETCH_ADMIN_PROFILE_DETAILS: "Admin data fetch successfully !",
        EDIT_ADMIN_PROFILE_DETAILS: "Your profile information has been updated",
        FORGOT_PASSWORD_OTP_SEND(email) {
            return "We have just sent you One Time Password on your registered email - " + email;
        },
        UPDATE_PASSWORD: "Update password successfully",
        FORGOT_PASSWORD_OTP_VERIFIED_SUCCESS: "Success! Your OTP has been verified!",
        PASSWORD_UPDATED_SUCCESS: "Password Updated successfully!",
        FETCH_DASHBOARD_DATA: "Fetch dashboard data successfully!",
        INCORRECT_EMAIL: "Incorrect Email Id",
        INCORRECT_PASSWORD: "Incorrect Password",
        DO_OTP_VERIFICATION: "Please do OTP verification first!",
        INCORRECT_OTP: "Please request a new one to continue!",
    },

    mailCampaign: {
        FETCH_DATA: "Fetch data successfully",
        SEND_MAIL_CAMPAIGN: "Campaign emails have been sent successfully."
    },

    commonApi: {
        FETCH_ROLES: "Fetch roles data successfully"
    },

    instLounge: {
        LOUNGE_NOT_FOUND: 'Invalid loungeId',
        FETCH_DATA: "Fetch data successfully",
        CLOSED_LOUNGE: "Closed lounge successfully",
        UNDO_LOUNGE: "Undo lounge data successfully"
    },

    colgDegree: {
        DEGREE_EXIST: "Degree name already exist, please choose another one!",
        COLG_DEGREE_ADDED_SUCCESS: "Degree name has been added successfully !",
        INVALID_DEGREE_ID: "Invalid degreeId",
        INVALID_DEPARTMENT_ID: "Invalid department Id",
        COLG_DEGREE_DELETED_SUCCESS: "Degree name has been deleted successfully",
        COLG_DEGREE_UPDATED_SUCCESS: "Degree data has been updated successfully !",
        FETCH_DEGREE_LIST: "Fetch degree list successfully!",
        DEGREE_USED: "Degree is currently in use by a user and cannot be deleted"
    },

    orgChapter: {
        ORG_CHAPTER_EXIST: "Chapter name already exist, please choose another one!",
        ORG_CHAPTER_ADDED_SUCCESS: "Chapter name has been added successfully !",
        INVALID_ORG_CHAPTER_ID: "Invalid chapterId",
        FETCH_CHAPTER_LIST: "Fetch chapter data successfully",
        ORG_CHAPTER_UPDATED_SUCCESS: "Chapter data has been updated successfully !",
        ORG_CHAPTER_DELETE_SUCCESS: "Chapter has been deleted successfully",
        FETCH_ORG_CHAPTER_LIST: "Fetch chapters list successfully!",
        ORG_CHAPTER_ACTIVE_SUCCESS: "Chapter has been active successfully",
        ORG_CHAPTER_DEACTIVE_SUCCESS: "Chapter has been deactive successfully",
        CHAPTER_IN_USED: "Chapter is currently in use and cannot be deleted",
    },

    colgDepartment: {
        DEPARTMENT_EXIST: "Department name already exist, please choose another one!",
        COLG_DEPARTMENT_ADDED_SUCCESS: "Department name has been added successfully !",
        INVALID_DEPARTMENT_ID: "Invalid DepartmentId",
        COLG_DEPT_DELETED_SUCCESS: "Department has been deleted successfully",
        COLG_DEPARTMENT_UPDATED_SUCCESS: "Department data has been updated successfully !",
        FETCH_DEPARTMENT_LIST: "Fetch Department list successfully!",
        DEPARTMENT_IN_USED: "Department is currently in use and cannot be deleted"
    },

    subAdmin: {
        GET_DASHBOARD_ACCESS: "Get dashboard credential successfully",
        INCORRECT_ROLE_ID: "Invalid roleId",
        EMAIL_ADDRESS_IS_TAKEN: "Email address is taken. Please choose another",
        ADD_ADMIN_SUCCESS: "Sub admin has been added successfully",
        ADMIN_NOT_FOUND: "Invalid admin orgAdminId",
        UPDATE_ADMIN_SUCCESS: "Sub admin data has been updated successfully",
        FETCH_ADMIN_SUCCESS: "Fetch admins list successfully",
        ADMIN_ACTIVATED: "Sub admin has been activated",
        ADMIN_DEACTIVATED: "Sub admin has been de-activated",
    },

    instUser: {
        USER_NOT_FOUND: "User not found",
        INVALID_USER_SEQ_ID: "Invalid userSeqId",
        DELETE_USER_REQUEST_SUCCESS: "User has been deleted",
        ACTIVE_USER: "User has been activated",
        FETCH_DATA: "Get User data successfully",
        DE_ACTIVE_USER: "User has been deactivated",
        REQUEST_ALREADY_ACCEPTED: "Request already accepted !",
        REQUEST_ALREADY_REJECTED: "Request already rejected !",
        ACCEPT_USER_REQUEST_SUCCESS: "Request Approved Successfully",
        REJECT_USER_REQUEST_SUCCESS: "Request rejected successfully",
    },

    userInvitation: {
        USER_INVITATION_EXIST: "User invitation already exist",
        USER_INVITATION_SUCCESS: "User invitation has been sent successfully",
        NO_FILE_FOUND: "csv file not found",
        GET_INVITATIONS: "Fetch data successfully",
        INVALID_BOD: "Some rows contain invalid date of birth. Please ensure all dateOfBirth values follow the format YYYY-MM-DD."
    },

    newsLetter: {
        NEWSLETTER_ADDED_SUCCESS: "NewsLetter has been added successfully !",
        INVALID_NEWSLETTER_ID: "Invalid newsLetterId",
        NEWSLETTER_MEDIA_UPLOAD_FAILED: "NewsLetter media upload failed !",
        NEWSLETTER_UPDATED_SUCCESS: "NewsLetter has been updated successfully !",
        NEWSLETTER_DELETED_SUCCESS: "NewsLetter has been deleted successfully !",
        FETCH_NEWSLETTER_LIST: "Fetch newsLetter list successfully!",
        FETCH_NEWSLETTER: "Fetch newsLetter data successfully!"
    },

    instLongue: {
        LONGUE_UPDATED: "Lounge updated successfully",
        LONGUE_NOT_FOUND: "Lounge not found",
        LOUNGE_DELETED: "Lounge has been deleted successfully",
        FETCH_LONGUE_LIST: "Fetch lounge list successfully",
        LOUNGE_CREATED: "Lounge has been created successfully"
    },

    instEvent: {
        EVENT_ADDED_SUCCESS: "Event has been added successfully !",
        INVALID_EVENT_ID: "Invalid eventId",
        EVENT_IMAGE_UPLOAD_FAILED: "Event image upload failed !",
        EVENT_UPDATED_SUCCESS: "Event has been updated successfully !",
        EVENT_DELETED_SUCCESS: "Event has been deleted successfully !",
        FETCH_EVENT_LIST: "Fetch event list successfully!",
        FETCH_EVENT: "Fetch event data successfully!",
        PROMOCODE_GENERATED: "Promocode generate successfully!",
        INVALID_EVENT_SCHEDULE: "One or more event schedules have an invalid eventDate (outside of event start and end date)."
    },

    instEventCategory: {
        EVENT_CATEGORY_ADDED_SUCCESS: "Event category has been added successfully !",
        INVALID_EVENT_CATEGORY_ID: "Invalid eventCategoryId",
        EVENT_CATEGORY_UPDATED_SUCCESS: "Event category has been updated successfully !",
        EVENT_CATEGORY_DELETED_SUCCESS: "Event category has been deleted successfully !",
        FETCH_EVENT_CATEGORY_LIST: "Fetch event category list successfully!",
        EVENT_CATEGORY_IN_USED: "Event category is currently in use and cannot be deleted",
        FETCH_EVENT_CATEGORY: "Fetch event category data successfully!",
        EVENT_CATEGORY_EXIST: "Event category name already exist",
        EVENT_CATEGORY_NOT_FOUND: "Event category not found"
    },
}