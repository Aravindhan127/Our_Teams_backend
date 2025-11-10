exports.uploadDir = {
    UPLOAD_DIR: "uploads",

    COLLEGE_BRANDING_FILE_DIR: "collegeBrandingFile",
    COLLEGE_LOGO_DIR: "collegeLogo",
    CHAT_MODULE_MEDIA: "chat",

    ORGANISATION_BRANDING_FILE_DIR: "organisationBrandingFile",
    ORGANISATION_LOGO_DIR: "organisationLogoS",

    APP_USER_PROFILE_IMAGE: "profiles",
    NEWSLETTER_DIR: "newsLetters",

    INST_LOUNGE_MEDIA_DIR: "instLoungeMedia",
    INST_EVENT_MEDIA_DIR: "instEventMedia",
    INST_EVENT_PRIVACY_POLICY_DIR: "privacyPolicyDoc",
    INST_EVENT_AGENDA_DIR: "instEventAgenda",
    INST_EVENT_QR_CODE_DIR: "instEventQrCode",
}

exports.sendEmailSubject = {
    SEND_WELCOME_MAIL_TO_COLLEGE: "Welcome to HiQLynks!",
    SEND_WELCOME_MAIL_TO_ORGANISATION: "Welcome to HiQLynks!",
    SEND_WELCOME_MAIL_TO_ADMIN: "Welcome to HiQLynks!",
    SEND_WELCOME_MAIL_TO_SUB_ADMIN: "Welcome to HiQLynks!",
    APPROVE_USER_REQUEST(orgName) {
        return `Welcome to ${orgName}!`;
    },
    REJECT_USER_REQUEST(orgName) {
        return `Reject from ${orgName}!`;
    },
    APPROVE_ORG_REQUEST(orgName) {
        return `Welcome to HiQLynks Network!`;
    },
    REJECT_ORG_REQUEST(orgName) {
        return `Reject from HiQLynks Network!`;
    },
    REGISTER_VERIFICATION: "Verify Your Email - OTP for Registration",
    FORGOT_PASSWORD: "HiQLynks Account Verification"
}