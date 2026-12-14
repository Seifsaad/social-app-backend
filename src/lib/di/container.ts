import {container} from 'tsyringe';
import {UserService} from "../../app/user/service/user.service";
import {UserController} from "../../app/user/controller/user.controller";
import {UserRepository} from "../../app/user/repository/user.repository";
import {PostService} from "../../app/post/service/post.service";
import {PostController} from "../../app/post/controller/post.controller";
import {PostRepository} from "../../app/post/repository/post.repository";
import {TOKENS} from "./tokens";
import {cacheProvider} from "../cache/init";
import {firebaseProvider, mailjetProvider, nodemailerProvider} from "../notification/init";
import {s3CloudProvider} from "../cloud/init";
import {AuthService} from "../../app/auth/service/auth.service";
import {AuthController} from "../../app/auth/controller/auth.controller";
import {AuthRepository} from "../../app/auth/repository/auth.repository";
import {BlockListRepository} from "../../app/user/repository/block-list.repository";
import {FriendListRepository} from "../../app/user/repository/friend-list.repository";
import {FriendRequestRepository} from "../../app/user/repository/friend-request.repository";


//service
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);
container.registerSingleton(TOKENS.AuthService, AuthService);


//controller
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);
container.registerSingleton(TOKENS.AuthController, AuthController);


//repository
container.registerSingleton(TOKENS.UserRepository, UserRepository);
container.registerSingleton(TOKENS.PostRepository, PostRepository);
container.registerSingleton(TOKENS.AuthRepository,AuthRepository );
container.registerSingleton(TOKENS.BlockListRepository, BlockListRepository);
container.registerSingleton(TOKENS.FriendListRepository, FriendListRepository);
container.registerSingleton(TOKENS.FriendRequestRepository, FriendRequestRepository);


//utils
container.registerInstance(TOKENS.CacheProvider, cacheProvider )
container.registerInstance(TOKENS.S3CloudProvider, s3CloudProvider );
container.registerInstance(TOKENS.NodeMailerProvider, nodemailerProvider );
container.registerInstance(TOKENS.MailjetProvider, mailjetProvider );
container.registerInstance(TOKENS.FirebaseProvider, firebaseProvider );



export default container;