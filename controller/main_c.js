/* 모듈 */
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");

/* 모델 및 레이아웃 */
const Payment = require("../models/Payment");
const User = require("../models/User");
const mainLayout = "layouts/main"

/* 서명키 */
const jwtSecret = process.env.JWT_SECRET || "my_secret_key"

// POST /login
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // 1. 입력한 이메일이 DB에 있는지 확인
    const user = await User.findOne({ email });
    if (!user) {
        // 알림창 띄우고 다시 로그인 페이지로!
        return res.status(401).send("<script>alert('가입되지 않은 이메일입니다.'); window.location.href='/login';</script>");
    }

    // 2. 비밀번호가 맞는지 해시 함수로 비교 (bcrypt.compare)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).send("<script>alert('비밀번호가 일치하지 않습니다.'); window.location.href='/login';</script>");
    }

    // 3. 모두 통과하면 JWT 토큰 발급
    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: "1d" });
    
    // 4. 쿠키에 토큰 저장 후 메인 페이지로 이동
    res.cookie("jwtToken", token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 
    });
    
    res.redirect("/");
});

// POST /register
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!name) {
        return res.status(400).send("<script>alert('회원가입 시 이름을 반드시 입력해야 합니다.'); window.location.href='/login';</script>");
    }

    // 1. 이미 가입된 이메일인지 확인
    const userExists = await User.findOne({ email });
    if (userExists) {
        return res.status(400).send("이미 가입된 이메일입니다.");
    }

    // 2. 비밀번호 암호화 (Salt rounds: 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. DB에 회원 정보 저장
    const user = await User.create({
        name,
        email,
        password: hashedPassword,
    });

    // 4. JWT 토큰 발급 (비밀키는 .env 파일에 JWT_SECRET=아무문자열 이 있어야 해)
    const token = jwt.sign(
        { id: user._id }, 
        jwtSecret, 
        { expiresIn: "1d" } // 하루 동안 유지되는 토큰
    );

    // 5. 생성된 토큰을 쿠키에 담아서 응답 (이름: jwtToken)
    res.cookie("jwtToken", token, {
        httpOnly: true, // 자바스크립트로 쿠키를 훔쳐가지 못하게 보안 설정
        maxAge: 24 * 60 * 60 * 1000 // 1일(밀리초 기준)
    });

    // 6. 가입 완료 후 메인 페이지(달력)로 이동!
    res.redirect("/");
});

// GET /date/:date
// 모든 하루 내역 표시하기
const getAllPayment = asyncHandler(async (req, res) => {
    const selectedDate = req.params.date;
    const data = await Payment.find({ 
        paymentDate: selectedDate, 
        userId: req.userId 
    }).sort({ paymentTime: 1 });

    res.render("date", {
        locals: { title: "내역 조회" },
        payments: data,
        date: selectedDate,
        layout: "layouts/main"
    });
});

// GET /add/:date
// 내역 추가 폼 화면 렌더링
const getAddPage = asyncHandler(async (req, res) => {
    const selectedDate = req.params.date;
    res.render("add", { 
        locals: { title: "내역 추가" },
        layout: mainLayout,
        date: selectedDate 
    });
});

// POST /add/:date
// 내역 DB 추가
const createPayment = asyncHandler(async (req, res) => {
    const selectedDate = req.params.date;
    
    // URL 파라미터의 날짜와 폼(Body) 데이터를 결합하여 저장
    await Payment.create({
        userId: req.userId,
        paymentDate: selectedDate,
        ...req.body 
    });

    // 등록 완료 후 보던 날짜의 내역 페이지로 리다이렉트
    res.redirect(`/date/${encodeURIComponent(selectedDate)}`);
});

// GET /edit/:date/:id
const getEditPage = asyncHandler(async (req, res) => {
    const selectedDate = req.params.date;
    const paymentId = req.params.id;

    // 수정할 기존 데이터를 ID로 조회
    const paymentData = await Payment.findById(paymentId);

    res.render("edit", {
        locals: { title: "내역 수정" },
        layout: "layouts/main",
        date: selectedDate,
        payment: paymentData 
    });
});

// PUT /edit/:date/:id
const updatePayment = asyncHandler(async (req, res) => {
    const selectedDate = req.params.date;
    const paymentId = req.params.id;

    // findByIdAndUpdate(찾을 ID, 바꿀 데이터)를 사용해서 DB 업데이트
    await Payment.findOneAndUpdate(
        { _id: paymentId, userId: req.userId }, 
        req.body
    );

    // 수정 완료 후 보던 날짜의 내역 페이지로 리다이렉트
    res.redirect(`/date/${encodeURIComponent(selectedDate)}`);
});

// DELETE /delete/:date/:id
const deletePayment = asyncHandler(async (req, res) => {
    const selectedDate = req.params.date;
    const paymentId = req.params.id;

    // Mongoose의 findByIdAndDelete를 사용해 해당 ID의 데이터를 DB에서 즉시 삭제
    await Payment.findOneAndDelete({ 
        _id: paymentId, 
        userId: req.userId 
    });

    // 삭제 완료 후 보던 날짜의 내역 페이지로 곧바로 리다이렉트! (화면은 그대로 새로고침된 것처럼 보임)
    res.redirect(`/date/${encodeURIComponent(selectedDate)}`);
});

// GET logout
const logoutUser = asyncHandler(async (req, res) => {
    // 브라우저 쿠키에 저장된 'jwtToken'을 삭제합니다.
    res.clearCookie("jwtToken");

    // 쿠키 삭제 후 로그인 페이지로 리다이렉트합니다.
    res.redirect("/login");
});

module.exports = {
    getAllPayment,
    registerUser,
    getAddPage,
    createPayment,
    getEditPage,
    updatePayment,
    deletePayment,
    logoutUser,
    loginUser,
};