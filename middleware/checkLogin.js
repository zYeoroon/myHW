const jwt = require("jsonwebtoken");
const jwtSecret = process.env.JWT_SECRET || "my_secret_key";

const checkLogin = async (req, res, next) => {
    // 1. 우리가 이전에 쿠키에 구워둔 'jwtToken'을 가져옵니다.
    const token = req.cookies.jwtToken;

    // 2. 토큰이 아예 없다면 (로그인을 안 했다면) 로그인 페이지로 쫓아냅니다.
    if (!token) {
        return res.redirect("/login");
    }

    try {
        // 3. 토큰이 진짜인지 비밀키로 검증합니다.
        const decoded = jwt.verify(token, jwtSecret);
        
        // 4. 검증 완료! 다음 작업에서 쓸 수 있게 유저의 고유 ID를 req에 담아줍니다.
        req.userId = decoded.id; 
        
        // 💡 꿀팁: 여기서 이걸 설정해두면 모든 EJS 파일에서 isLoggedIn 변수를 쓸 수 있어!
        // 컨트롤러마다 귀찮게 isLoggedIn: true 를 넘길 필요가 없어집니다.
        res.locals.isLoggedIn = true; 

        // 5. 무사히 통과했으니 원래 가려던 라우터로 보내줍니다.
        next();
    } catch (error) {
        // 토큰 유효기간이 끝났거나 위조되었다면 다시 로그인하라고 쫓아냅니다.
        res.redirect("/login");
    }
};

module.exports = checkLogin;