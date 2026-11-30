export const TOKENS = {
    UserService: Symbol("UserService"),
    PostService: Symbol("PostService"),
    AuthService: Symbol("AuthService"),

    UserController: Symbol("UserController"),
    PostController: Symbol("PostController"),
    AuthController: Symbol("AuthController"),

    UserRepository: Symbol("UserRepository"),
    PostRepository: Symbol("PostRepository"),
    AuthRepository: Symbol("AuthRepository"),

    CacheProvider: Symbol("CacheProvider"),
    S3CloudProvider: Symbol("S3CloudProvider"),
    NodeMailerProvider: Symbol("NotificationProvider"),
    MailjetProvider: Symbol("MailjetProvider"),
    FirebaseProvider: Symbol("FirebaseProvider"),
}