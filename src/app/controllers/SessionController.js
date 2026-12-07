import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as Yup from "yup";
import authConfig from "./../../config/auth.js";
import User from "../models/User.js";

class SessionController {
  async store(request, response) {
    try {
      const schema = Yup.object({
        email: Yup.string().email().required(),
        password: Yup.string().required(),
      });
      const isValid = await schema.validateSync(request.body, { strict: true });

      const emailOrPasswordIncorrect = () => {
        return response
          .status(401)
          .json({ error: "Email or password incorrect ." });
      };

      if (!isValid) {
        emailOrPasswordIncorrect();
      }

      const { email, password } = request.body;

      const existUser = await User.findOne({
        where: {
          email,
        },
      });

      if (!existUser) {
        return emailOrPasswordIncorrect();
      }

      const passwordCorrect = await bcrypt.compare(
        password,
        existUser.password_hash,
      );

      if (!passwordCorrect) {
        return emailOrPasswordIncorrect();
      }

      const token = jwt.sign(
        {
          id: existUser.id,
          admin: existUser.admin,
        },
        authConfig.secret,
        {
          expiresIn: authConfig.expiresIn,
        },
      );

      return response.status(200).json({
        id: existUser.id,
        admin: existUser.admin,
        cpf: existUser.cpf,
        name: existUser.name,
        email: existUser.email,
        token,
      });
    } catch (_err) {
      return response.status(500).json({ message: "Internal server Error" });
    }
  }
}

export default new SessionController();
