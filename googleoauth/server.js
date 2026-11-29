import {config} from 'dotenv'
import express from 'express'
import passport from 'passport'
import {Strategy as GoogleStrategy} from 'passport-google-oauth20'
import morgan from 'morgan'

config()

const app = express();
app.use(morgan('dev'))

app.get('/health',(req,res)=>{
    res.send("Hello world")
})

app.use(passport.initialize())

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_Client_ID,
    clientSecret: process.env.GOOGLE_Client_secret,
    callbackURL: "/auth/google/callback"
},(_, __, profile, done)=>{
    return done(null,profile);
}))


app.get('/auth/google',
    passport.authenticate('google',{scope :["profile", "email"]})
)


app.get('/auth/google/callback',
    passport.authenticate('google',{
        session :false,
        failureRedirect:'/'}),
    (req,res)=>{
        console.log(req.user);
        res.send("Google authentication Successful")
    }
)

app.listen(3000,()=>{
    console.log("server is running on port 3000");
})