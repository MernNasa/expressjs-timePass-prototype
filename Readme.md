# Express MongoDB Project

## Environment Variables

The `.env` file is not committed to the project. Create a `.env` file in the project root and add the following keys:

```env
PORT=8000
JWT_SCRECT=your_jwt_secret
MONGODB_URL=your_mongodb_connection_string

EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Key descriptions

- `PORT` - Port on which the server runs. Defaults to `8000` when it is not set.
- `JWT_SCRECT` - Secret key used to create and verify JWT tokens.
- `MONGODB_URL` - MongoDB connection string.
- `EMAIL_USER` - Email address used by Nodemailer.
- `EMAIL_PASS` - Email account or app password used by Nodemailer.
- `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name.
- `CLOUDINARY_API_KEY` - Your Cloudinary API key.
- `CLOUDINARY_API_SECRET` - Your Cloudinary API secret.

Do not commit `.env` or add real credentials to this README. Use your own values for every key.