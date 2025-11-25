# API Documentation - RentPrompts Application

This document lists all API endpoints used in the RentPrompts application codebase.

## Table of Contents
- [Authentication APIs](#authentication-apis)
- [User APIs](#user-apis)
- [Product APIs](#product-apis)
- [AI Apps (Rapps) APIs](#ai-apps-rapps-apis)
- [Model APIs](#model-apis)
- [Blog APIs](#blog-apis)
- [Workshop APIs](#workshop-apis)
- [Course APIs](#course-apis)
- [Payment APIs](#payment-apis)
- [Notification APIs](#notification-apis)
- [Chat APIs](#chat-apis)
- [Search APIs](#search-apis)
- [Media APIs](#media-apis)
- [Purchase APIs](#purchase-apis)
- [Rating APIs](#rating-apis)
- [Comment APIs](#comment-apis)
- [Miscellaneous APIs](#miscellaneous-apis)

---

## Authentication APIs

### Login
- **Endpoint**: `/api/auth/login`
- **Method**: `POST`
- **Description**: User login endpoint
- **Body**: `{ email, password }`
- **Location**: `app/(mainapp)/(auth)/sign-in/page.tsx`

### Logout
- **Endpoint**: `/api/auth/logout`
- **Method**: `POST`
- **Description**: User logout endpoint
- **Location**: `pages/api/auth/logout.ts`

### NextAuth
- **Endpoint**: `/api/auth/[...nextauth]`
- **Method**: Multiple
- **Description**: NextAuth authentication handler for OAuth providers
- **Location**: `pages/api/auth/[...nextauth].ts`

---

## User APIs

### Get Current User
- **Endpoint**: `/api/users/meapi`
- **Method**: `GET`
- **Description**: Fetch current authenticated user data
- **Credentials**: Include
- **Locations**: Multiple files including `lib/payload-utils.ts`, `lib/userStore.ts`, `app/hooks/useNotifications.ts`

### Get User
- **Endpoint**: `/api/users/getUser`
- **Method**: `GET`
- **Description**: Fetch user details
- **Location**: `provider/User/index.tsx`

### Create User (Sign Up)
- **Endpoint**: `/api/users`
- **Method**: `POST`
- **Description**: Create new user account
- **Body**: `{ email, password, user_name, role }`
- **Location**: `app/(mainapp)/(auth)/sign-up/page.tsx`

### Get User by Username
- **Endpoint**: `/api/users/getByUserName/:username`
- **Method**: `GET`
- **Description**: Fetch user profile by username
- **Locations**: Multiple profile-related components

### Update User Profile
- **Endpoint**: `/api/users/:userId`
- **Method**: `PATCH`
- **Description**: Update user profile information
- **Locations**: Profile editing components

### Get User Followers
- **Endpoint**: `/api/users/:userId/followers`
- **Method**: `GET`
- **Description**: Get list of user followers
- **Locations**: User profile components

### Get User Following
- **Endpoint**: `/api/users/:userId/following`
- **Method**: `GET`
- **Description**: Get list of users being followed
- **Locations**: User profile components

### Follow/Unfollow User
- **Endpoint**: `/api/users/:userId/follow`
- **Method**: `POST/DELETE`
- **Description**: Follow or unfollow a user
- **Locations**: User profile components

---

## Product APIs

### Get All Products
- **Endpoint**: `/api/products/get-all-products`
- **Method**: `GET`
- **Query Params**: `page`, `limit`, `sort`, `category`, etc.
- **Description**: Fetch paginated list of products with filters
- **Location**: `components/ProductReel.tsx`

### Get Product by Slug
- **Endpoint**: `/api/products/productbyslug/:slug`
- **Method**: `GET`
- **Description**: Fetch product details by slug
- **Location**: `services/products/productBySlug.ts`

### Get Product by ID
- **Endpoint**: `/api/products/:productId`
- **Method**: `GET`
- **Description**: Fetch product details by ID
- **Locations**: Multiple product detail pages

### Create Product
- **Endpoint**: `/api/products`
- **Method**: `POST`
- **Description**: Create a new product
- **Body**: Product data with images
- **Locations**: Product creation forms

### Update Product
- **Endpoint**: `/api/products/:productId`
- **Method**: `PATCH`
- **Description**: Update product details
- **Locations**: Product editing components

### Delete Product
- **Endpoint**: `/api/products/:productId`
- **Method**: `DELETE`
- **Description**: Delete a product
- **Locations**: Product management components

### Like Product
- **Endpoint**: `/api/products/likes/:productId`
- **Method**: `PATCH`
- **Description**: Like or unlike a product
- **Location**: `app/card.tsx`

### Get Product Comments
- **Endpoint**: `/api/products/comment/:productId`
- **Method**: `GET`
- **Description**: Fetch comments for a product
- **Location**: `components/ProductCommentsSection.tsx`

### Add Product Comment
- **Endpoint**: `/api/products/comment/:productId`
- **Method**: `POST`
- **Description**: Add a comment to a product
- **Body**: `{ text, userId }`
- **Location**: `components/ProductCommentsSection.tsx`

### Update Product Comment
- **Endpoint**: `/api/products/comment/:productId/:commentId`
- **Method**: `PATCH`
- **Description**: Update a product comment
- **Location**: `components/ProductCommentsSection.tsx`

### Delete Product Comment
- **Endpoint**: `/api/products/comment/:productId/:commentId`
- **Method**: `DELETE`
- **Description**: Delete a product comment
- **Locations**: Comment components

---

## AI Apps (Rapps) APIs

### Get All Rapps
- **Endpoint**: `/api/rapps`
- **Method**: `GET`
- **Query Params**: `page`, `limit`, `sort`, etc.
- **Description**: Fetch paginated list of AI apps
- **Locations**: Multiple rapp listing components

### Get Rapp by Slug
- **Endpoint**: `/api/rapps/getBySlug/:slug`
- **Method**: `GET`
- **Description**: Fetch AI app details by slug
- **Locations**: Rapp detail pages

### Get Rapp by ID
- **Endpoint**: `/api/rapps/:rappId`
- **Method**: `GET`
- **Description**: Fetch AI app details by ID
- **Locations**: Multiple rapp components

### Live Preview Rapp
- **Endpoint**: `/api/rapps/livepreview/:id`
- **Method**: `GET`
- **Description**: Fetch rapp data for live preview
- **Location**: `app/api/live-preview/fetchRapp.ts`

### Run Rapp
- **Endpoint**: `/api/run/:rappId`
- **Method**: `POST`
- **Description**: Execute an AI app with input parameters
- **Body**: `{ obj, url (optional), credentials }`
- **Location**: `components/rent/RentForm.tsx`

### Like Rapp
- **Endpoint**: `/api/rapps/rappsLikes/:rappId`
- **Method**: `GET`
- **Description**: Like or unlike an AI app
- **Location**: `app/card.tsx`

### Get Rapp Comments
- **Endpoint**: `/api/rapps/comment/:rappId`
- **Method**: `GET`
- **Description**: Fetch comments for an AI app
- **Locations**: Rapp comment components

### Add Rapp Comment
- **Endpoint**: `/api/rapps/comment/:rappId`
- **Method**: `POST`
- **Description**: Add a comment to an AI app
- **Locations**: Rapp comment components

---

## Model APIs

### Get All Models
- **Endpoint**: `/api/models/getAllModel`
- **Method**: `GET`
- **Query Params**: `type`, `page`
- **Description**: Fetch models filtered by type
- **Location**: `services/models/modelServices.ts`

### Get Model by Slug
- **Endpoint**: `/api/models/getBySlug/:slug`
- **Method**: `GET`
- **Description**: Fetch model details by slug
- **Location**: `services/models/modelServices.ts`

### Live Preview Model
- **Endpoint**: `/api/models/livepreview/:id`
- **Method**: `GET`
- **Description**: Fetch model data for live preview
- **Location**: `app/api/live-preview/fetchModel.ts`

---

## Blog APIs

### Get All Blogs
- **Endpoint**: `/api/blogs`
- **Method**: `GET`
- **Query Params**: `page`, `limit`, etc.
- **Description**: Fetch paginated list of blogs
- **Locations**: Blog listing components

### Get Blog by Slug
- **Endpoint**: `/api/blogs/getBySlug/:slug`
- **Method**: `GET`
- **Description**: Fetch blog details by slug
- **Locations**: Blog detail pages

### Live Preview Blog
- **Endpoint**: `/api/blogs/livepreview/:id`
- **Method**: `GET`
- **Description**: Fetch blog data for live preview
- **Location**: `app/api/live-preview/fetchBlog.ts`

### Create Blog
- **Endpoint**: `/api/blogs`
- **Method**: `POST`
- **Description**: Create a new blog post
- **Locations**: Blog creation forms

### Update Blog
- **Endpoint**: `/api/blogs/:blogId`
- **Method**: `PATCH`
- **Description**: Update blog post
- **Locations**: Blog editing components

### Delete Blog
- **Endpoint**: `/api/blogs/:blogId`
- **Method**: `DELETE`
- **Description**: Delete a blog post
- **Locations**: Blog management components

---

## Workshop APIs

### Get All Workshops
- **Endpoint**: `/api/workshops`
- **Method**: `GET`
- **Description**: Fetch list of workshops
- **Locations**: Workshop listing components

### Get Workshop by ID
- **Endpoint**: `/api/workshops/:workshopId`
- **Method**: `GET`
- **Description**: Fetch workshop details
- **Locations**: Workshop detail pages

### Create Workshop Order
- **Endpoint**: `/api/workshops/create-workshop-order/:workshopId`
- **Method**: `POST`
- **Description**: Create an order for workshop enrollment
- **Body**: `{ name, email, phone, couponCode }`
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Validate Workshop Coupon
- **Endpoint**: `/api/workshops/validate-coupon`
- **Method**: `POST`
- **Description**: Validate a coupon code for workshop
- **Body**: `{ code, workshopId, originalPrice, userId }`
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Initialize Workshop Razorpay Payment
- **Endpoint**: `/api/workshops/init-workshop-razorpay`
- **Method**: `POST`
- **Description**: Initialize Razorpay payment for workshop
- **Body**: `{ orderId, currency }`
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Verify Workshop Razorpay Payment
- **Endpoint**: `/api/workshops/verify-workshop-razorpay`
- **Method**: `POST`
- **Description**: Verify Razorpay payment for workshop
- **Body**: `{ razorpayPaymentId, razorpayOrderId, orderCreationId }`
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Initialize Workshop PhonePe Payment
- **Endpoint**: `/api/workshops/init-workshop-phonepe`
- **Method**: `POST`
- **Description**: Initialize PhonePe payment for workshop
- **Locations**: `lib/academy-validation.ts`

### Verify Workshop PhonePe Payment (Frontend Proxy)
- **Endpoint**: `/api/workshops/verify-phonepe`
- **Method**: `POST`
- **Description**: Frontend proxy to verify PhonePe payment
- **Body**: `{ transactionId, orderId }`
- **Location**: `app/api/workshops/verify-phonepe/route.ts`

### Verify Workshop PhonePe Payment (Backend)
- **Endpoint**: `/api/workshops/verify-workshop-phonepe`
- **Method**: `POST`
- **Description**: Backend endpoint to verify PhonePe payment
- **Body**: `{ transactionId, orderId }`
- **Locations**: `lib/academy-validation.ts`

---

## Course APIs

### Get All Courses
- **Endpoint**: `/api/courses`
- **Method**: `GET`
- **Description**: Fetch list of courses
- **Locations**: Course listing components

### Get Course by ID
- **Endpoint**: `/api/courses/:courseId`
- **Method**: `GET`
- **Description**: Fetch course details
- **Locations**: Course detail pages

### Create Course Order
- **Endpoint**: `/api/create-course-order/:courseId`
- **Method**: `POST`
- **Description**: Create an order for course enrollment (handles free and paid)
- **Body**: `{ name, email, phone }`
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Initialize Course Razorpay Payment
- **Endpoint**: `/api/init-course-razorpay/:orderId`
- **Method**: `POST`
- **Description**: Initialize Razorpay payment for course
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Verify Course Razorpay Payment
- **Endpoint**: `/api/verify-course-razorpay`
- **Method**: `POST`
- **Description**: Verify Razorpay payment for course
- **Body**: `{ orderId, razorpayPaymentId, razorpayOrderId }`
- **Locations**: `app/(mainapp)/checkout/page.tsx`, `lib/academy-validation.ts`

### Initialize Course PhonePe Payment
- **Endpoint**: `/api/init-course-phonepe/:orderId`
- **Method**: `POST`
- **Description**: Initialize PhonePe payment for course
- **Locations**: `lib/academy-validation.ts`

### Verify Course PhonePe Payment (Frontend Proxy)
- **Endpoint**: `/api/courses/verify-phonepe`
- **Method**: `POST`
- **Description**: Frontend proxy to verify PhonePe payment
- **Body**: `{ transactionId, orderId }`
- **Location**: `app/api/courses/verify-phonepe/route.ts`

### Verify Course PhonePe Payment (Backend)
- **Endpoint**: `/api/verify-course-phonepe`
- **Method**: `POST`
- **Description**: Backend endpoint to verify PhonePe payment
- **Body**: `{ transactionId, orderId }`
- **Locations**: `lib/academy-validation.ts`

---

## Payment APIs

### Create Razorpay Order (Coins)
- **Endpoint**: `/api/create-razorpay-order`
- **Method**: `POST`
- **Description**: Create Razorpay order for coin purchase
- **Body**: `{ amount, currency, packageId }`
- **Locations**: Coin purchase components

### Verify Razorpay Payment (Coins)
- **Endpoint**: `/api/verify-razorpay-payment`
- **Method**: `POST`
- **Description**: Verify Razorpay payment for coin purchase
- **Body**: Payment verification data
- **Locations**: Coin purchase components

### Create PhonePe Order
- **Endpoint**: `/api/create-phonepe-order`
- **Method**: `POST`
- **Description**: Create PhonePe order for coin purchase
- **Locations**: Coin purchase components

### Verify PhonePe Payment
- **Endpoint**: `/api/verify-phonepe-payment`
- **Method**: `POST`
- **Description**: Verify PhonePe payment for coin purchase
- **Locations**: Coin purchase components

---

## Notification APIs

### Get My Notifications
- **Endpoint**: `/api/notifications/my-notifications`
- **Method**: `GET`
- **Query Params**: `page`, `limit`, `filter` (all/read/unread)
- **Description**: Fetch user's notifications with pagination
- **Credentials**: Include
- **Location**: `app/hooks/useNotifications.ts`

### Mark Notification as Read
- **Endpoint**: `/api/notifications/markRead/:notificationId`
- **Method**: `PATCH`
- **Description**: Mark a notification as read
- **Credentials**: Include
- **Location**: `app/hooks/useNotifications.ts`

---

## Chat APIs

### Get User Chats
- **Endpoint**: `/api/chatrooms/:userId/chats`
- **Method**: `GET`
- **Description**: Fetch all chat rooms for a user
- **Location**: `components/ChatTestPage.tsx`

### Get Chat Messages
- **Endpoint**: `/api/chatrooms/:chatId/messages`
- **Method**: `GET`
- **Query Params**: `depth=2`
- **Description**: Fetch messages for a specific chat room
- **Location**: `components/ChatTestPage.tsx`

### Send Message
- **Endpoint**: `/api/chatrooms/:chatId/send`
- **Method**: `POST`
- **Description**: Send a message in a chat room
- **Body**: `{ text, senderId, mediaId (optional) }`
- **Location**: `components/ChatTestPage.tsx`

---

## Search APIs

### Global Search
- **Endpoint**: `/api/search`
- **Method**: `GET`
- **Query Params**: `q` (search query)
- **Description**: Search across all collections (rapps, models, blogs, products, users)
- **Location**: `app/api/search/route.ts`

### Backend Global Search
- **Endpoint**: `/api/globalSearch`
- **Method**: `GET`
- **Query Params**: `query`
- **Description**: Backend global search endpoint
- **Location**: Called from `/api/search` route

---

## Media APIs

### Upload Media (Image)
- **Endpoint**: `/api/media`
- **Method**: `POST`
- **Description**: Upload image files
- **Body**: FormData with file
- **Locations**: Multiple upload components including `components/ChatTestPage.tsx`

### Upload Product Files
- **Endpoint**: `/api/product_files`
- **Method**: `POST`
- **Description**: Upload product-related files
- **Body**: FormData with file
- **Locations**: Product upload components

### Save Media
- **Endpoint**: `/api/media/save`
- **Method**: `POST`
- **Description**: Save media to user's collection
- **Locations**: Media save components

---

## Purchase APIs

### Get User Purchases
- **Endpoint**: `/api/purchases/getUserPurchases`
- **Method**: `GET`
- **Query Params**: `purchaseType`, `page`, `limit`
- **Description**: Fetch user's purchase history
- **Credentials**: Include
- **Location**: `components/PurchaseProduct.tsx`

### Deduct Joules (Credits)
- **Endpoint**: `/api/rappsPurchases/deduct-joules`
- **Method**: `POST`
- **Description**: Deduct credits after running an AI app
- **Body**: `{ RappsId, modelId }`
- **Credentials**: Include
- **Location**: `components/rent/RentForm.tsx`

---

## Rating APIs

### Rate Item
- **Endpoint**: `/api/:collection/rate/:itemId`
- **Method**: `POST`
- **Description**: Rate a product, rapp, or other item
- **Body**: `{ rating, userId }`
- **Locations**: Rating components

### Get Item Rating
- **Endpoint**: `/api/:collection/:itemId/rating`
- **Method**: `GET`
- **Description**: Get rating information for an item
- **Locations**: Rating display components

---

## Comment APIs

### Get AI App Comments
- **Endpoint**: `/api/rapps/comment/:rappId`
- **Method**: `GET`
- **Description**: Fetch comments for an AI app
- **Locations**: AI app comment sections

### Add AI App Comment
- **Endpoint**: `/api/rapps/comment/:rappId`
- **Method**: `POST`
- **Description**: Add comment to an AI app
- **Body**: `{ text, userId }`
- **Locations**: AI app comment sections

### Update AI App Comment
- **Endpoint**: `/api/rapps/comment/:rappId/:commentId`
- **Method**: `PATCH`
- **Description**: Update an AI app comment
- **Locations**: AI app comment sections

### Delete AI App Comment
- **Endpoint**: `/api/rapps/comment/:rappId/:commentId`
- **Method**: `DELETE`
- **Description**: Delete an AI app comment
- **Locations**: AI app comment sections

---

## Miscellaneous APIs

### Live Preview (Generic)
- **Endpoint**: `/api/:slug/:id`
- **Method**: `GET`
- **Query Params**: `depth=1`
- **Description**: Generic live preview endpoint for any collection
- **Location**: `app/api/live-preview/fetchPage.ts`

### Model Error Email
- **Endpoint**: `/api/model-error-email-sent`
- **Method**: `POST`
- **Description**: Send email notification when model error occurs
- **Body**: `{ errorMessage }`
- **Location**: `components/rent/RentForm.tsx`

### Payout
- **Endpoint**: `/api/payout`
- **Method**: `POST`
- **Description**: Process creator payout requests
- **Locations**: Payout components

### Get Pricing Packages
- **Endpoint**: `/api/pricing-packages`
- **Method**: `GET`
- **Description**: Fetch available pricing packages
- **Locations**: Pricing page components

---

## Environment Variables

The application uses the following base URL for API calls:
- **NEXT_PUBLIC_PAYLOAD_SERVER_URL**: Base URL for the Payload CMS backend server

## API Authentication

Most authenticated endpoints require:
- **Credentials**: `include` (for cookie-based authentication)
- **Headers**: `Content-Type: application/json` (for JSON payloads)

## Real-time Features

The application uses **Pusher** for real-time notifications:
- **Channel Pattern**: `my-channel-{userId}`
- **Event**: `new-notification`
- **Environment Variables**:
  - `NEXT_PUBLIC_PUSHER_KEY`
  - `NEXT_PUBLIC_PUSHER_CLUSTER`

---

## Notes

1. **Frontend Proxy Routes**: Some payment verification endpoints (`/api/courses/verify-phonepe`, `/api/workshops/verify-phonepe`) are Next.js API routes that proxy requests to the backend.

2. **Backend Routes**: Most `/api/*` endpoints are served by the Payload CMS backend at `NEXT_PUBLIC_PAYLOAD_SERVER_URL`.

3. **NextAuth Routes**: Authentication routes under `/api/auth/` are handled by NextAuth.js in the `pages/api/auth/` directory.

4. **Payment Methods**: The application supports both Razorpay and PhonePe payment gateways for courses and workshops.

5. **File Uploads**: File uploads use FormData and are sent to specific media endpoints.

6. **Pagination**: Most list endpoints support pagination with `page` and `limit` query parameters.

---

**Last Updated**: Generated from codebase analysis
**Total Endpoints**: 100+ unique API endpoints across all categories
