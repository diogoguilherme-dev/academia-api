import bcrypt from "bcrypt";
import { Op } from "sequelize";
import { v4 } from "uuid";
import * as Yup from "yup";
import { extractFilename } from "../../utils/AvatarHelper.js";
import Enrollment from "../models/Enrollment.js";
import Plan from "../models/Plan.js";
import User from "../models/User.js";

class UserController {
  async store(request, response) {
    const schema = Yup.object({
      name: Yup.string()
        .trim()
        .min(3, "The name must have at least 3 characters.")
        .max(60, "The name must have a maximum of 60 characters.")
        .matches(
          /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/,
          "The name must contain only letters.",
        )
        .required(),
      cpf: Yup.string()
        .matches(
          /^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/,
          "Enter a valid CPF without dots or hyphens",
        )
        .required(),
      email: Yup.string()
        .trim()
        .lowercase()
        .email("Enter a valid email address.")
        .max(150, "The email must be no more than 150 characters long.")
        .required(),
      password: Yup.string()
        .min(6, "The password must be at least 6 characters long.")
        .required(),
      admin: Yup.boolean(),
    });
    try {
      schema.validateSync(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ error: err.errors });
    }
    const { name, cpf, email, password, admin } = request.body;

    const path_avatar = extractFilename(request.file);

    const existUser = await User.findOne({
      where: {
        email,
      },
    });

    if (existUser) {
      return response
        .status(409)
        .json({ message: "This email is already registered." });
    }

    const existCpf = await User.findOne({
      where: {
        cpf,
      },
    });

    if (existCpf) {
      return response
        .status(409)
        .json({ message: "The CPF is already registered." });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      id: v4(),
      name,
      cpf,
      email,
      path: path_avatar,
      password_hash,
      admin,
    });

    return response.status(201).json({
      id: user.id,
      name: user.name,
      cpf: user.cpf,
      email: user.email,
      path: user.path,
      admin: user.admin,
    });
  }

  async index(_request, response) {
    try {
      const users = await User.findAll();

      return response.status(200).json(users);
    } catch (err) {
      return response.status(500).json({ message: err.message });
    }
  }

  async show(request, response) {
    try {
      const { name } = request.query;

      const userWhere = name
        ? {
            [Op.or]: [
              { name: { [Op.iLike]: `%${name}%` } },
              { cpf: { [Op.iLike]: `%${name}%` } },
            ],
          }
        : undefined;

      const enrollments = await Enrollment.findAll({
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "name", "email", "cpf"],
            where: userWhere,
          },
          {
            model: Plan,
            as: "plan",
            attributes: { exclude: ["createdAt", "updatedAt"] },
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      return response.status(200).json(enrollments);
    } catch (err) {
      return response.status(500).json({ message: err.message });
    }
  }

  async update(request, response) {
    const { id } = request.params;

    const idSchema = Yup.string().uuid("Insira um id válido.");

    try {
      idSchema.validateSync(id);
    } catch (err) {
      return response.status(400).json({ message: err.message });
    }
    try {
      const { id } = request.params;

      const schema = Yup.object({
        name: Yup.string()
          .trim()
          .min(3, "The name must have at least 3 characters.")
          .max(60, "The name must have a maximum of 60 characters.")
          .matches(
            /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/,
            "The name must contain only letters.",
          ),
        cpf: Yup.string().matches(
          /^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{11}$/,
          "Enter a valid CPF without dots or hyphens",
        ),
        email: Yup.string()
          .trim()
          .lowercase()
          .email("Enter a valid email address.")
          .max(150, "The email must be no more than 150 characters long."),
        password: Yup.string().min(
          6,
          "The password must be at least 6 characters long.",
        ),
      });

      let validatedData;
      try {
        validatedData = schema.validateSync(request.body, {
          abortEarly: false,
          stripUnknown: true,
        });
      } catch (err) {
        return response.status(400).json({ message: err.errors[0] });
      }

      const { name, email, cpf, password } = validatedData;

      const user = await User.findByPk(id);
      if (!user) {
        return response.status(404).json({ message: "User not found." });
      }

      if (email && email !== user.email) {
        const existEmail = await User.findOne({
          where: {
            email,
            id: { [Op.ne]: id },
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
            id: { [Op.ne]: id },
          },
        });

        if (existCpf) {
          return response
            .status(400)
            .json({ message: "This CPF is already registered." });
        }
      }

      const updatePayload = { name, email, cpf };

      if (password) {
        updatePayload.password_hash = await bcrypt.hash(password, 10);
      }

      await user.update(updatePayload);

      return response.status(200).json({
        message: "User successfully updated",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (err) {
      if (err instanceof Yup.ValidationError) {
        const errorMessages = err.inner.map((error) => error.message);
        return response.status(400).json({ erros: errorMessages });
      }
      return response.status(500).json({ message: "Internal server error." });
    }
  }

  async delete(request, response) {
    try {
      const { id } = request.params;

      const user = await User.findOne({
        where: { id },
      });

      if (!user) {
        return response
          .status(404)
          .json({ message: "This user does not exist." });
      }

      await user.destroy();

      return response.status(204).send();
    } catch (err) {
      return response.status(400).json({ message: err.message });
    }
  }

  async bulkDelete(request, response) {
    try {
      const schema = Yup.object({
        ids: Yup.array()
          .of(Yup.string().uuid("All IDs must be valid"))
          .min(1, "Select at least one user")
          .required(),
      });

      schema.validateSync(request.body, { abortEarly: false });

      const { ids } = request.body;

      const deletedCount = await User.destroy({
        where: {
          id: { [Op.in]: ids },
        },
      });

      if (deletedCount === 0) {
        return response.status(404).json({ message: "No user selected" });
      }

      return response.status(204).send();
    } catch (err) {
      if (err instanceof Yup.ValidationError) {
        return response.status(400).json({ errors: err.errors });
      }

      return response.status(500).json({ message: err.message });
    }
  }
}

export default new UserController();
