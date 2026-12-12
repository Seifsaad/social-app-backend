# DB Design

## User

- id
- userName
- email
- password
- provider
- profilePicPath
- isVerified
- coverPicPath
- dob
- gender
- phoneNumber
- isDeleted
- bio[db-design.md](db-design.md)
- createdAt
- updatedAt

## Post

- id
- userId[db-design.md](db-design.md)
- content
- attachmentPath
- commentCounts
- reactionCounts
- isDeleted
- createdAt
- updatedAt

## Comment/Reply

- id
- userId[db-design.md](db-design.md)
- postId
- parentId id of comment optional
- content
- attachmentPath
- reactionCounts
- createdAt
- updatedAt

## Reaction

- id
- userId
- refId
- refModel [Post,Comment,Reel,Story]
- reactionType [love,like,care,sad,angry]
- createdAt
- updatedAt