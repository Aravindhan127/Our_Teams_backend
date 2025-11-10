
exports.catchAsyncError = (func) => (req, res, next) => {
    Promise.resolve(func(req, res, next)).catch((err) => {
        console.error('catchAsyncError Error1612:', err);
        next(err);
    });
};
