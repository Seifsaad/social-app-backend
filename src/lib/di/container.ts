import {container} from 'tsyringe';
import {UserService} from "../../app/user/service/user.service";
import {UserController} from "../../app/user/controller/user.controller";
import {UserRepository} from "../../app/user/repository/user.repository";
import {PostService} from "../../app/post/service/post.service";
import {PostController} from "../../app/post/controller/post.controller";
import {PostRepository} from "../../app/post/repository/post.repository";
import {TOKENS} from "./tokens";
import {cacheProvider} from "../cache/init";
import {mailjetProvider, nodemailerProvider} from "../email/init";
import {s3CloudProvider} from "../cloud/init";
import {FirebaseProvider} from "../../pkg/notification/firebase";

//service
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);


//controller
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);

//repository
container.registerSingleton(TOKENS.UserRepository, UserRepository);
container.registerSingleton(TOKENS.PostRepository, PostRepository);

//utils
// container.registerSingleton(TOKENS.CacheProvider, cacheProvider );
// container.registerSingleton(TOKENS.CloudProvider, s3CloudProvider );
// container.registerSingleton(TOKENS.NodeMailerProvider, nodemailerProvider );
// container.registerSingleton(TOKENS.MailjetProvider, mailjetProvider );
// container.registerSingleton(TOKENS.FirebaseProvider,  );




export default container;