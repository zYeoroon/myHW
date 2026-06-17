const mongoose = require("mongoose");

// 결제 내역
const PaymentSchema = new mongoose.Schema({
    userId: {   // 유저별 데이터 구분용 
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // User 모델을 참조함
        required: true
    },

    paymentDate: {
        type: String,
        required: true,
    },

    // 결제 시간
    paymentTime: {
        type: String,
        required: true,
    },
    // 수입/지출
    type: {
        type: String,
        enum: ['수입', '지출'],
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    // 변동금액
    changeAmount: {
        type: Number,
        required: true,
    },
    // 현재금액
    currentAmount: {
        type: Number,
        required: true,
    }
});

module.exports = mongoose.model("Payment", PaymentSchema);