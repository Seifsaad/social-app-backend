export const TOKENS = {
    UserService: Symbol("UserService"),
    PostService: Symbol("PostService"),
    AuthService: Symbol("AuthService"),
    CommentService: Symbol("CommentService"),


    UserController: Symbol("UserController"),
    PostController: Symbol("PostController"),
    AuthController: Symbol("AuthController"),
    CommentController: Symbol("CommentController"),

    UserRepository: Symbol("UserRepository"),
    PostRepository: Symbol("PostRepository"),
    AuthRepository: Symbol("AuthRepository"),
    CommentRepository: Symbol("CommentRepository"),
    BlockListRepository: Symbol("BlockListRepository"),
    FriendListRepository: Symbol("FriendListRepository"),
    FriendRequestRepository: Symbol("FriendRequestRepository"),

    CacheProvider: Symbol("CacheProvider"),
    S3CloudProvider: Symbol("S3CloudProvider"),
    NodeMailerProvider: Symbol("NotificationProvider"),
    MailjetProvider: Symbol("MailjetProvider"),
    FirebaseProvider: Symbol("FirebaseProvider"),
}