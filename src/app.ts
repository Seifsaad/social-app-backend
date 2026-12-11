import "reflect-metadata"
import express from 'express';
import cookieParser from 'cookie-parser';
import {router} from "./route";
import {globalErrorHandler} from "./lib/error/error.handler";
import cors from 'cors'

export function createApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api',router)
    app.use(cors({origin: '*'}));
    app.post('/',(req,res,next)=>{
        console.log(req.body);
        res.send('ok')
    })
    app.use(globalErrorHandler);
    return app
}

