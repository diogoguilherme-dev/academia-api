import 'dotenv/config';

export default {
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRES_IN,
};

// ea479445108cea9fd7a2ba26678dce552a5c61c788f2570fefe640ab857cfd76