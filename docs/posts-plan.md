# Posts Feature — Implementation Plan & TODO Tasks

## Overview

Implement full **CRUD** (Create, Read, Update, Delete) for the **Posts** feature, aligned with:
- **DB Design** ([`docs/db-design.md`](./db-design.md)): `id`, `userId`, `content`, `attachmentPath`, `commentCounts`, `reactionCounts`, `isDeleted`, `createdAt`, `updatedAt`
- **Tech Stack** ([`docs/requirements.md`](./requirements.md)): Express 5, TypeScript, MongoDB/Mongoose, S3 Cloud Provider (for attachments), Redis (optional caching), Zod (optional request validation)
- **Architecture**: Same module structure as `src/app/user`, **Repository Pattern** (`AbstractRepository<T>`), and **Dependency Injection** (`tsyringe` via `TOKENS` & `container.ts`)

---

## Current State Audit

Already scaffolded in `src/app/post/` and `src/lib/di/`:
- `src/lib/di/tokens.ts` — `TOKENS.PostService`, `TOKENS.PostController`, `TOKENS.PostRepository` are defined
- `src/lib/di/container.ts` — `PostService`, `PostController`, `PostRepository` are registered as singletons
- `src/app/post/model/post.model.ts` — partial `IPost` and `schema` (missing `attachmentPath`, `isDeleted`, `timestamps: true`, `postDocument` type, and has `commentsCount`/`reactionsCount` vs `commentCounts`/`reactionCounts` in DB design)
- `src/app/post/repository/post.repository.ts` — extends `AbstractRepository<IPost>` (no custom query/pagination methods yet)
- `src/app/post/service/post.service.ts` — empty `@injectable()` class injecting `TOKENS.PostRepository`
- `src/app/post/controller/post.controller.ts` — empty `@injectable()` class injecting `TOKENS.PostService`
- `src/app/post/post.route.ts` — empty file
- `src/route.ts` — `// router.use('/post')` is commented out
- Missing compared to `src/app/user/`:
  - `src/app/post/interface/post.interface.ts`
  - `src/app/post/errors.ts`

---

## Target Module Structure (Matching `src/app/user`)

```text
src/app/post/
├── controller/
│   └── post.controller.ts
├── interface/
│   └── post.interface.ts
├── model/
│   └── post.model.ts
├── repository/
│   └── post.repository.ts
├── service/
│   └── post.service.ts
├── errors.ts
└── post.route.ts
```

---

## API Endpoints Design

All post endpoints should be protected with `authGuard` (`src/lib/auth/authGuard.ts`) so `req.user` is populated (note: verify `req.user.id` / `req.user._id` from JWT payload).

| Method | Path | Description | Auth | Media |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/post` | Create a new post (text + optional attachment) | `authGuard` | `multerUploadSingle('attachment')` (optional) |
| `GET` | `/api/post` | Get paginated feed of non-deleted posts | `authGuard` | — |
| `GET` | `/api/post/:id` | Get a single post by ID (if not deleted) | `authGuard` | — |
| `PATCH` | `/api/post/:id` | Update post `content` / `attachment` (owner only) | `authGuard` | `multerUploadSingle('attachment')` (optional) |
| `DELETE` | `/api/post/:id` | Soft-delete post (`isDeleted: true`, owner only) + optional S3 cleanup | `authGuard` | — |

*(Optional / Next step)*: `POST /api/post/get-presigned-url` if client-side direct S3 upload is preferred, matching `user.controller.ts`.

---

## TODO Tasks

### 1. Interface & Domain Errors
- [ ] **Create `src/app/post/interface/post.interface.ts`**
  - Define `IPost` matching `docs/db-design.md`:
    - `userId: Types.ObjectId`
    - `content: string`
    - `attachmentPath?: string`
    - `commentCounts: number`
    - `reactionCounts: number`
    - `isDeleted: boolean`
    - `createdAt?: Date`
    - `updatedAt?: Date`
  - Define DTO/input types if needed (e.g., `ICreatePostInput`, `IUpdatePostInput`, `IPaginationQuery`).
- [ ] **Create `src/app/post/errors.ts`**
  - Define `AppError` instances following `src/app/user/errors.ts`:
    - `postNotFound = new AppError("Post not found", 404)`
    - `postForbidden = new AppError("You are not allowed to modify this post", 403)`
    - `postContentOrAttachmentRequired = new AppError("Post content or attachment is required", 400)` (or `postContentRequired`)

### 2. Mongoose Model (`src/app/post/model/post.model.ts`)
- [ ] Import `IPost` from `../interface/post.interface` and export `export type postDocument = HydratedDocument<IPost>`.
- [ ] Align schema fields with `docs/db-design.md`:
  - `userId`: `{ type: Schema.Types.ObjectId, ref: "User", required: true, index: true }`
  - `content`: `{ type: String, required: true, trim: true, minlength: 1, maxlength: 2000 }` (adjust `maxlength` if needed; currently `200`)
  - `attachmentPath`: `{ type: String }` (optional)
  - `commentCounts`: `{ type: Number, default: 0 }` (reconcile naming from `commentsCount`)
  - `reactionCounts`: `{ type: Number, default: 0 }` (reconcile naming from `reactionsCount`)
  - `isDeleted`: `{ type: Boolean, default: false, index: true }`
- [ ] Enable `{ timestamps: true }` on the `Schema` so `createdAt` and `updatedAt` are automatically managed.

### 3. Repository Layer (`src/app/post/repository/post.repository.ts` & `src/lib/db/abstract.repository.ts`)
- [ ] Check `AbstractRepository<T>` (`src/lib/db/abstract.repository.ts`):
  - Currently provides `create`, `update`, `delete`, `getOne`.
  - Decide whether to add `getMany` / `findPaginated` to `AbstractRepository<T>` or implement post-specific list queries directly in `PostRepository`.
- [ ] Extend `PostRepository` with post-specific methods (always filtering `isDeleted: false` for active reads):
  - `findActiveById(postId: string): Promise<postDocument | null>` — finds `{ _id: postId, isDeleted: false }` (optionally populates `userId` with `userName`, `profilePicturePath`).
  - `findPaginatedFeed(page: number, limit: number, userId?: string)` — returns paginated non-deleted posts sorted by `createdAt: -1` plus total count.
  - `softDelete(postId: string, userId: string): Promise<postDocument | null>` — updates `{ _id: postId, userId, isDeleted: false }` with `{ isDeleted: true }`.

### 4. Service Layer (`src/app/post/service/post.service.ts`)
- [ ] Inject dependencies via `@injectable()` constructor:
  - `@inject(TOKENS.PostRepository) private readonly postRepository: PostRepository`
  - `@inject(TOKENS.S3CloudProvider) private readonly cloudProvider: ICloudProvider` (for `attachmentPath` upload/delete, matching `UserService`)
  - *(Optional)* `@inject(TOKENS.CacheProvider) private readonly cacheProvider: ICacheProvider` (if caching feed/posts)
- [ ] Implement CRUD methods:
  - **`createPost(userId: string, content: string, file?: Express.Multer.File)`**
    - If `file` is provided, read buffer (`fs.readFileSync(file.path)`), upload via `this.cloudProvider.uploadFile(file, \`posts/${userId}\`)`, and store `attachmentPath`.
    - Call `this.postRepository.create({ userId, content, attachmentPath })`.
  - **`getPosts(page: number, limit: number, userId?: string)`**
    - Call `this.postRepository.findPaginatedFeed(page, limit, userId)` and return `{ posts, pagination }`.
  - **`getPostById(postId: string)`**
    - Call `this.postRepository.findActiveById(postId)`; throw `postNotFound` if null.
  - **`updatePost(postId: string, userId: string, content?: string, file?: Express.Multer.File)`**
    - Fetch existing active post via `this.postRepository.findActiveById(postId)`; throw `postNotFound` if missing.
    - Verify ownership (`post.userId.toString() === userId`); throw `postForbidden` if mismatch.
    - If a new `file` is uploaded: upload to S3 and delete the old `attachmentPath` from S3 if it existed.
    - Update via `this.postRepository.update({ _id: postId, isDeleted: false }, updateData)`.
  - **`deletePost(postId: string, userId: string)`**
    - Fetch existing active post; throw `postNotFound` if missing.
    - Verify ownership; throw `postForbidden` if mismatch.
    - Soft-delete via `this.postRepository.update({ _id: postId }, { isDeleted: true })`.
    - *(Optional)* Delete `attachmentPath` from S3 via `this.cloudProvider.deleteFile(post.attachmentPath)` (or keep if soft-deleted posts can be restored).

### 5. Controller Layer (`src/app/post/controller/post.controller.ts`)
- [ ] Keep `@injectable()` and `@inject(TOKENS.PostService)`.
- [ ] Implement Express handlers with `try { ... } catch (error) { next(error); }`:
  - `createPost` — extract `userId` from `req.user`, `content` from `req.body`, `file` from `req.file`; return `201` with created post.
  - `getPosts` — parse `page` & `limit` from `req.query` (with safe defaults like `page = 1`, `limit = 10`); return `200` with list + pagination metadata.
  - `getPostById` — read `req.params.id`; return `200` with post.
  - `updatePost` — read `req.params.id`, `req.user`, `req.body`, `req.file`; return `200` with updated post.
  - `deletePost` — read `req.params.id`, `req.user`; return `200` with confirmation message.

### 6. Routing & App Wiring
- [ ] **Implement `src/app/post/post.route.ts`** (mirroring `src/app/user/user.route.ts`):
  - Resolve controller from `container.resolve<PostController>(TOKENS.PostController)`.
  - Apply `authGuard` to post routes.
  - Wire `POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id` (with `multerUploadSingle('attachment')` on `POST /` and `PATCH /:id`).
- [ ] **Enable route in `src/route.ts`**:
  - Import `postRouter` from `./app/post/post.route`.
  - Uncomment and complete: `router.use('/post', postRouter)`.

### 7. Verification
- [ ] Run `npm run build` (`tsc`) to verify zero TypeScript compilation errors.
- [ ] Test all 5 CRUD endpoints (`POST`, `GET` list, `GET` by ID, `PATCH`, `DELETE`) with authenticated requests, ownership checks (403), missing post checks (404), and optional attachment upload.
