const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true, // 이메일은 중복 가입을 막기 위해 고유값으로 설정!
    },
    password: {
        type: String,
        required: true,
    }
});

module.exports = mongoose.model("User", UserSchema);