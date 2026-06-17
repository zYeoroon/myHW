require("dotenv").config();

/* 모듈 등록 */
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const connectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const methodOverride = require("method-override");

/* app객체, port 등록 */
const app = express();
const port = process.env.PORT || 3000;

/* 미들웨어 등록 */
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());
app.use(methodOverride("_method"));

/* 레이아웃/뷰/정적파일 */
app.use(expressLayouts);
app.set("view engine", "ejs");
app.set("views", "./views");
app.use(express.static("public"));

/* 라우터 */
app.use("/", require("./routes/main_r"));


connectDB();

app.listen(port, () => {
    console.log(`App listening on port ${port}`);
});

