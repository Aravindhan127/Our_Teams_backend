
exports.userApiResponses = {
    INTERNAL_SERVER_ERROR: "Something went wrong !",
    INCORRECT_EMAIL: "Incorrect Email Id",
    INCORRECT_PASSWORD: "Incorrect Password",
    UPDATE_DATA: "Update data successfully",
    ORG_MISSING: "Please provide the selected orgId in the request headers",

    notifications: {
        FETCH_DATA: "Fetch data successfully"
    },

    mentor: {
        UPDATE_MENTOR_DETAILS: 'Update mentor details has been successfully',
        FETCH_DATA: 'Fetch data successfully'
    },

    user: {
        SINGUP_OTP_VERIFIED: "Success! Your OTP has been verified!",
        INVALID_CHAPTER_ID: "Invalid chapterId",
        PROFILE_DELETED: "User profile has been deleted successfully",
        INVALID_EMAIL: "Invalid Email",
        INVALID_PERSON_ID: "Invalid userId",
        SINGUP_OTP_RESEND: "Success! Your OTP has been Send!",
        EMAIL_ADDRESS_IS_TAKEN: "Email address is taken. Please choose another",
        USER_LOGGED_IN_SUCCESS: "Succes! You’re now logged in and ready to go!",
        USER_REGISTER_SUCCESS: "Succes! User data register successfully!",
        INCORRECT_OTP: "Please request a new one to continue",
        INCORRECT_OTP_MSG: "Oops! That OTP doesn’t seem right. Please try again.",
        PROFILE_UPDATE: "User Profile update successfully",
        UPDATE_PROFILE: "User profile update successfully",
        USER_FETCH_DATA: "User data fetch successfully !",
        FETCH_DATA: "Get data successfully !",
        USER_NOT_FOUND: "User not registered",
        FORGOT_PASSWORD_OTP_SEND(email) {
            return "We have just sent you One Time Password on your registered email - " + email;
        },
        FORGOT_PASSWORD_OTP_SEND_MSG: "OTP has been sent to your registered email",
        OTP_HAS_BEEN_VERIFIED: "Success! Your OTP has been verified!",
        FIRST_VERIFY_OTP: "Please do OTP verification first!",
        INVALID_ORG_CODE: "Invalid Organisation code!",
        ORG_CODE_EXIST: "Organisation code exist.",
        PASSWORD_UPDATED_SUCCESS: "Password has been updated successfully!",
        USER_REQUEST_SEND: "User register request send successfully.",
        INVALID_ORG_ID: "Invalid orgId",
        ALREADY_REQUEST_SEND: "User already send request for this Organisation !",
        FETCH_DATA_SUCCESS: "Fetch list successfully",
        ALREADY_REQUEST_SEND_FOR_COLG: "User already send request for this college !",
        INVALID_COLG_ID: "Invalid college ID!",
        INVAlID_DEGREE_ID: "Invalid degreeId",
        INVAlID_DEPT_ID: "Invalid deptId"
    },

    chatModule: {
        SEND_MSG: "Send message successfully",
        GET_MSG_LIST: "Fetch data successfully",
        INVALID_RECEIVER_ID: "Invalid receiverId"
    },

    network: {
        FETCH_NETWORK_USER_DATA: "Network user data retrieved successfully.",
        FETCH_NETWOR_USER_DATA: "Fetch data successfully",
        SEND_CONNECTION_REQUEST: "Connection request sent successfully!",
        INVALID_USER_ID: "Invalid connection user ID.",
        USER_UNABLE_ACCESS: "You do not have permission to access this data.",
        ALREADY_REQUEST_SEND: "A connection request has already been sent!",
        REQUEST_NOT_FOUND: "No connection request found.",
        ACCEPTED_CONNECTION_REQUEST: "Connection request accepted successfully!",
        REJECTED_CONNECTION_REQUEST: "Connection request rejected successfully!",
        REQUEST_ALREADY_ACCEPTED: "This connection request has already been accepted.",
        REQUEST_ALREADY_REJECTED: "This connection request has already been rejected.",
        WITHDRAW_CONNECTION_REQUEST: "Connection request withdrawn successfully."
    },

    newsLetter: {
        FETCH_NEWSLETTER_LIST: "Fetch newsletter list successfully",
        ADD_COMMENT_SUCCESS: "Comment added successfully",
        FETCH_COMMENT_LIST: "Fetch comment list successfully",
        ADD_FAVOURITE_SUCCESS: "Newsletter has been added to favourite list",
        REMOVE_FAVOURITE_SUCCESS: "Newsletter has been removed from favourite list",
        FETCH_FAVOURITE_SUCCESS: "Fetch favourite news successfully",
        ADD_SAVE_SUCCESS: "Newsletter has been saved successfully",
        REMOVE_SAVE_SUCCESS: "Newsletter has been removed from saved newsletter list",
        FETCH_SAVE_SUCCESS: "Fetch saved news successfully",
        NO_SAVED_NEWSLETTER_FOUND: "No saved news found",
        NEWSLETTER_ALREADY_REMOVED_FROM_FAVOURITE: "Newsletter already removed from favourite list",
        NEWSLETTER_ALREADY_REMOVED_FROM_SAVED_LIST: "Newsletter already removed from saved list",
        NEWSLETTER_ALREADY_FAVOURITE: "News already added to favourite",
        NEWSLETTER_ALREADY_SAVED: "News already saved",
        NO_FAVOURITE_NEWSLETTER_FOUND: "No favourite news found",
        NO_COMMENT_FOUND: "No comment found",
    },

    instLounge: {
        LONGUE_CREATED: "Longue created successfully",
        FETCH_DATA: "Fetch data successfully",
        LOUNGE_NOT_FOUND: "LoungeId  invalid",
        LOUNGE_NOT_FOUND_OR_NOT_CLOSED: "Lounge not found",
        UNDO_LOUNGE_SUCCESS: "Undo lounge successfully",
        LONGUE_CLOSED: "Longue closed successfully",
        FOLLOW_LONGUE: "Followed lounge successfully",
        UNFOLLOW_LONGUE: "Unfollowed lounge successfully",
        LONGUE_DELETED: "Longue deleted successfully",
        LONGUE_UPDATED: "Longue updated successfully",
        LONGUE_FETCHED: "Longue fetched successfully",
        LONGUE_NOT_FOUND: "Longue not found",
        OPTION_NOT_FOUND: "Invalid poll optinId",
        ADD_POLL_VOTE: "Vote cast successfully for the poll option.",
        REMOVE_POLL_VOTE: "Vote removed successfully from the poll option.",
        LONGUE_ALREADY_CLOSED: "Longue already closed",
        LONGUE_ALREADY_DELETED: "Longue already deleted",
        FETCH_PUBLISHED_LIST: "Fetch published list successfully",
        FETCH_PENDING_LIST: "Fetch pending list successfully",
        LONGUE_ALREADY_FAVOURITE: "Longue already added to favourite",
        NO_COMMENT_FOUND: "No comment found",
        LONGUE_ALREADY_PUBLISHED: "Longue already published",
        ADD_COMMENT_SUCCESS: "Comment added successfully",
        FETCH_COMMENT_LIST: "Fetch comment list successfully",
        ADD_FAVOURITE_SUCCESS: "Longue has been added to favourite list",
        REMOVE_FAVOURITE_SUCCESS: "Longue has been removed from favourite list",
        FETCH_FAVOURITE_SUCCESS: "Fetch favourite longues successfully",
        LONGUE_NOT_FOUND_IN_FAVOURITE_LIST: "Longue not found in favourite list",
    },

    instEvent: {
        FETCH_EVENT_LIST: "Fetch event list successfully!",
        FETCH_EVENT: "Fetch event data successfully!",
        FETCH_DATA: "Fetch data successfully",
        INVALID_EVENT_ID: "Invalid eventId",
        INVALID_PROMOCODE: "Invalid promocode",
        PROMOCODE_IS_NOT_REUSABLE: "Promocode is not reusable.",
        REGISTRATION_CLOSED: "Registration closed for this event",
    },

    instEventGuest: {
        EVENT_GUEST_ADDED_SUCCESS: "Event guest has been added successfully !",
        INVALID_EVENT_GUEST_ID: "Invalid eventGuestId",
        INVALID_CODE: "Invalid guest QR code",
        FETCH_EVENT_GUEST: "Fetch event guest list successfully!",
        GUEST_LIMIT_EXCEEDED: "Ticket sold out for this event",
        INVALID_TICKET_ID: "Invalid ticketId",
        FETCH_TICKET: "Fetch event ticket list successfully!",
        INVALID_PERSON_ID: "Invalid personId",
        SCANNED_EVENTS: "Event data scanned successfully."
    },

    instDeviceToken: {
        DEVICE_TOKEN_ADDED_SUCCESS: "Device token has been added successfully !",
        FETCH_DEVICE_TOKEN: "Fetch device token list successfully!",
        DEVICE_TOKEN_NOT_FOUND: "Device token not found",
        DEVICE_TOKEN_DELETED: "Device token has been deleted successfully"
    }

}