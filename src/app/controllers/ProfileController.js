import bcrypt from "bcrypt";
import * as Yup from "yup";
import User from "../models/User.js";

class ProfileController {
  async show(request, response) {
    try {
      const id = request.userId;

      if (!id) {
        return response.status(404).json({ message: "Token not provided" });
      }

      const existUser = await User.findByPk(id);

      if (!existUser) {
        return response.status(404).json({ message: "User not found" });
      }

      return response.status(200).json({
        id: existUser.id,
        cpf: existUser.cpf,
        name: existUser.name,
        email: existUser.email,
      });
    } catch (err) {
      return response.status(500).json({ error: err.erros });
    }
  }

  async update(request, response) {
    try {
      const id = request.userId;

      if (!id) {
        return response.status(404).json({ message: "Token not provided." });
      }

      const user = await User.findByPk(id);

      if (!user) {
        return response.status(404).json({ message: "User not found." });
      }

      const { name, email, cpf, password, admin } = request.body;

      const schema = Yup.object({
        name: Yup.string(),
        cpf: Yup.string().matches(
          /^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/,
          "Informe um CPF válido sem pontos/traço",
        ),
        email: Yup.string().email(),
        password: Yup.string().min(6),
        admin: Yup.boolean(),
      });

      schema.validateSync(request.body, { abortEarly: false });

      if (email && email !== user.email) {
        const existEmail = await User.findOne({
          where: {
            email,
          },
        });

        if (existEmail) {
          return response
            .status(400)
            .json({ message: "This email is already registered." });
        }
      }

      if (cpf && cpf !== user.cpf) {
        const existCpf = await User.findOne({
          where: {
            cpf,
          },
        });

        if (existCpf) {
          return response
            .status(400)
            .json({ message: "this cpf is already registered." });
        }
      }

      const updatePayload = { name, email, cpf, admin };

      if (password) {
        updatePayload.password_hash = await bcrypt.hash(password, 10);
      }

      await user.update(updatePayload);

      return response.status(200).json({
        message: "User successfully updated",
        user: {
          id: user.id,
          admin: user.admin,
          name: user.name,
          email: user.email,
        },
      });
    } catch (err) {
      if (err instanceof Yup.ValidationError) {
        const errorMessages = err.inner.map((error) => error.message);
        return response.status(400).json({ erros: errorMessages });
      }
      return response.status(500).json({ error: err.erros });
    }
  }
}

export default new ProfileController();
