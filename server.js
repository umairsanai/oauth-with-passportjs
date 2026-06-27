import express from "express"
import cookieParser from "cookie-parser"
import morgan from "morgan"
import passport from "passport";
import "./auth.js"

const app = express();
const DB = new Map();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(morgan("dev"));
app.use(cookieParser());



app.get("/", (req, res) => {
    res.send(`
        <a href="/auth"> 
            <button> Authenticate With Google </button>
        </a>
    `);
});

app.get('/auth', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

app.get('/auth/callback', 
  passport.authenticate('google', { failureRedirect: '/', session: false }),
  (req, res) => {

    res.cookie("secret-cookie", "something-random", {
        maxAge: 0.5 * 24 * 60 * 60 * 1000
    });

    res.json({
        status: "success",
        user: req.user
    });

    res.redirect('/authenticated');
});

app.get("/authenticated", (req, res) => {
    if (!req.cookies["secret-cookie"]) {
        return res.status(401).send(`
            <h1> You are not authenticated! </h1>
            <a href="/">
                <button> Main Page </button>
            </a>
        `);
    }
    res.status(200).send("Hello Mr. Authenticated!");
});


app.listen(3000, () => {
    console.clear();
    console.log("Server started...");
});
