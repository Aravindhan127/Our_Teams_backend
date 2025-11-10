
const bcrypt = require('bcrypt');
const { uuid } = require("unique-string-generator");

const hashPassword = async (plainPassword) => {
    const saltRounds = 11;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    return hashedPassword;
};

const verifyPassword = async (plainPassword, hashedPassword) => {
    try {
        const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
        return isMatch;
    } catch (error) {
        console.error('Error verifying password:', error);
        return false;
    }
};

function generatePassword(length = 8) {
    const specialChars = "!@#$%^&*()_+[]{}|;:,.<>?";
    const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";

    const getRandomChar = (chars) => chars[Math.floor(Math.random() * chars.length)];
    let password = [
        getRandomChar(specialChars),
        getRandomChar(uppercaseChars),
        getRandomChar(lowercaseChars),
        getRandomChar(numbers),
    ];

    const allChars = specialChars + uppercaseChars + lowercaseChars + numbers;
    for (let i = password.length; i < length; i++) {
        password.push(getRandomChar(allChars));
    }

    password = password.sort(() => Math.random() - 0.5).join('');

    return password;
}

module.exports = {
    hashPassword,
    verifyPassword,
    generatePassword
};
