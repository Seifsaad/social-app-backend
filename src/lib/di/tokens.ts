export const TOKENS = {
    UserService: Symbol("UserService"),
    PostService: Symbol("PostService"),

    UserController: Symbol("UserController"),
    PostController: Symbol("PostController"),

    UserRepository: Symbol("UserRepository"),
    PostRepository: Symbol("PostRepository"),

    CacheProvider: Symbol("CacheProvider"),
    CloudProvider: Symbol("CloudProvider"),
    NodeMailerProvider: Symbol("NotificationProvider"),
    MailjetProvider: Symbol("MailjetProvider"),
    FirebaseProvider: Symbol("FirebaseProvider"),
}