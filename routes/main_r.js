/* 모듈 */
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

/* 모델 및 레이아웃 */
const mainLayout = "layouts/main"
const Payment = require("../models/Payment");

/* 로그인 체크 미들웨어 */
const checkLogin = require("../middleware/checkLogin");
const jwtSecret = process.env.JWT_SECRET || "my_secret_key";

/* 컨트롤러 */
const {
    getAllPayment,
    registerUser,
    getAddPage,
    createPayment,
    getEditPage,
    updatePayment,
    deletePayment,
    logoutUser,
    loginUser,
} = require("../controller/main_c");

/* ---------- 로그인 인증 불필요 ----------*/

// GET / 
// 홈 화면
router.get("/", (req, res) => {
let isLoggedIn = false;
    const token = req.cookies.jwtToken;

    // 접속한 사람한테 토큰이 있다면 진짜인지 살짝 검사만 해봄
    if (token) {
        try {
            jwt.verify(token, jwtSecret);
            isLoggedIn = true; // 진짜 토큰이면 로그인 상태로 인정!
        } catch (error) {
            isLoggedIn = false; // 토큰이 썩었거나 가짜면 로그아웃 상태로 취급
        }
    }

    // 화면 띄울 때 로그인 상태(isLoggedIn)를 같이 넘겨줘서 ejs에서 문구가 바뀌게 함
    res.render("index", { 
        locals: { title: "Home" }, 
        layout: mainLayout,
        isLoggedIn: isLoggedIn 
    });
});

// GET /login
// 로그인 화면
router.get("/login", (req, res) => {
    res.render("login", {layout: false});
})

// POST /register
// 회원가입
router.post("/register",registerUser);

// GET /logout
// 로그아웃
router.get("/logout", logoutUser);

// POST /login
// 로그인
router.post("/login", loginUser);

/* ---------- 로그인 인증 필요  ---------- */

// GET /date/:date
// date에 해당하는 모든 내역 불러오기
router.get("/date/:date", checkLogin, getAllPayment);

// 가계부 내역 추가 (화면 렌더링 및 DB 저장)
router.get("/add/:date", checkLogin, getAddPage);
router.post("/add/:date", checkLogin, createPayment);

// 가계부 내역 수정 화면 렌더링
router.get("/edit/:date/:id", checkLogin, getEditPage);
router.put("/edit/:date/:id", checkLogin, updatePayment);

// 가계부 내역 삭제
router.delete("/delete/:date/:id", checkLogin, deletePayment);

module.exports = router;