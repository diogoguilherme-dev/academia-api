import { addDays, isAfter } from "date-fns";
import { Op } from "sequelize";
import { v4 } from "uuid";
import * as Yup from "yup";
import Enrollment from "../models/Enrollment.js";
import Plan from "../models/Plan.js";
import User from "../models/User.js";

class EnrollmentController {
  async store(request, response) {
    const schema = Yup.object({
      user_id: Yup.string().required(),
      plan_id: Yup.string().required(),
    });

    try {
      schema.validateSync(request.body, { abortEarly: false, strict: true });
    } catch (err) {
      return response.status(400).json({ message: err.errors });
    }

    const { user_id, plan_id } = request.body;

    try {
      const user = await User.findByPk(user_id);
      if (!user) {
        return response.status(400).json({ message: "User not found." });
      }

      const plan = await Plan.findByPk(plan_id);
      if (!plan) {
        return response.status(400).json({ message: "Plan not found." });
      }

      const existEnrollment = await Enrollment.findOne({
        where: {
          user_id,
          end_date: {
            [Op.gt]: new Date(),
          },
        },
      });

      if (existEnrollment) {
        return response
          .status(400)
          .json({ message: "This user already has an active enrollment." });
      }

      const startDate = new Date();
      const endDate = addDays(startDate, plan.duration_days);

      const enrollment = await Enrollment.create({
        id: v4(),
        user_id,
        plan_id,
        start_date: startDate,
        end_date: endDate,
      });

      return response.status(201).json({
        id: enrollment.id,
        user_id: enrollment.user_id,
        plan_id: enrollment.plan_id,
        registration_number: enrollment.registration_number,
        start_date: startDate,
        end_date: endDate,
      });
    } catch (err) {
      console.error("Erro ao criar matrícula:", err);
      return response
        .status(500)
        .json({ message: err.message || "Internal server error." });
    }
  }

  async index(_request, response) {
    try {
      const enrollments = await Enrollment.findAll({
        include: [
          {
            model: User,
            as: "user",
            where: { admin: false },
            attributes: ["id", "name", "email", "cpf"],
          },
          { model: Plan, as: "plan", attributes: ["id", "name", "value"] },
        ],
      });

      const formattedEnrollments = enrollments.map((enrollment) => {
        return {
          ...enrollment.toJSON(),
          active: isAfter(enrollment.end_date, new Date()),
        };
      });

      return response.status(200).json(formattedEnrollments);
    } catch (err) {
      return response.status(400).json({ message: err.message });
    }
  }

  async search(request, response) {
    try {
      const { name, onlyActive } = request.query;

      const userWhere = name
        ? {
            [Op.or]: [
              { name: { [Op.iLike]: `%${name}%` } },
              { cpf: { [Op.iLike]: `%${name}%` } },
            ],
          }
        : undefined;

      const enrollmentWhere =
        onlyActive === "true"
          ? {
              end_date: { [Op.gte]: new Date() },
            }
          : undefined;

      const enrollments = await Enrollment.findAll({
        where: enrollmentWhere,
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

      const formattedEnrollments = enrollments.map((enrollment) => {
        const data = enrollment.toJSON();
        return {
          ...data,
          active: new Date(data.end_date) >= new Date(),
        };
      });

      return response.status(200).json(formattedEnrollments);
    } catch (err) {
      return response.status(500).json({ message: err.message });
    }
  }

  async show(request, response) {
    try {
      const enrollment = await Enrollment.findOne({
        where: { user_id: request.userId },
        include: [
          {
            model: Plan,
            as: "plan",
            attributes: ["id", "name", "value", "duration_days", "description"],
          },
        ],
      });

      if (!enrollment) {
        return response.status(404).json({ message: "Enrollment not found." });
      }

      return response.status(200).json(enrollment);
    } catch (err) {
      console.error(err);
      return response.status(500).json({ message: "Internal server error" });
    }
  }

  async update(request, response) {
    const { id } = request.params;

    const idSchema = Yup.string().uuid("Enter a valid ID");

    try {
      idSchema.validateSync(id);
    } catch (err) {
      return response.status(400).json({ message: err.message });
    }

    const schema = Yup.object({
      plan_id: Yup.string().uuid("Select a valid plan"),
      end_date: Yup.date().typeError("Invalid due date."),
      active: Yup.boolean(),
    });

    try {
      schema.validateSync(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ message: err.errors[0] });
    }

    try {
      const { plan_id, end_date, active } = request.body;

      const enrollment = await Enrollment.findByPk(id);
      if (!enrollment) {
        return response.status(400).json({ message: "Enrollment not found." });
      }

      const updatePayload = {};

      if (plan_id) {
        const plan = await Plan.findByPk(plan_id);

        if (!plan) {
          return response.status(400).json({ message: "Plan not found." });
        }

        updatePayload.plan_id = plan_id;

        if (!end_date) {
          const newEndDate = addDays(new Date(), plan.duration_days);
          updatePayload.end_date = newEndDate;
          updatePayload.active = isAfter(newEndDate, new Date());
        }
      }

      if (end_date) {
        const parsedEndDate = new Date(end_date);
        updatePayload.end_date = parsedEndDate;
        updatePayload.active =
          typeof active === "boolean"
            ? active
            : isAfter(parsedEndDate, new Date());
      } else if (typeof active === "boolean") {
        updatePayload.active = active;
      }

      await enrollment.update(updatePayload);

      const updatedEnrollment = await Enrollment.findByPk(id, {
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "name", "cpf", "email"],
          },
          {
            model: Plan,
            as: "plan",
            attributes: ["id", "name", "value", "duration_days"],
          },
        ],
      });

      return response.status(200).json({
        ...updatedEnrollment.toJSON,
        active: isAfter(updatedEnrollment.end_date, new Date()),
      });
    } catch (err) {
      console.error(err);
      return response.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(request, response) {
    try {
      const { id } = request.params;

      const enrollment = await Enrollment.findOne({
        where: { id },
      });

      if (!enrollment) {
        return response.status(404).json({ message: "Enrollment not found." });
      }

      await enrollment.destroy();

      return response.status(204).send();
    } catch (err) {
      return response.status(400).json({ message: err.message });
    }
  }
}

export default new EnrollmentController();
