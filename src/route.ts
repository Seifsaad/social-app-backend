import {Router} from 'express'
import {authRouter} from "./app/auth/auth.route";
import {postRouter} from "./app/post/post.route";
import {userRouter} from "./app/user/user.route";
import {createHandler} from "graphql-http/lib/use/express";
import {GQLHandler} from "./graphql";


export const router = Router()

router.use('/auth', authRouter)
router.use('/user', userRouter)
router.use('/post', postRouter)
// router.use('/comment')
router.all('/graphql', GQLHandler)