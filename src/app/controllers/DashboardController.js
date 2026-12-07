import { endOfMonth, startOfMonth, subMonths } from "date-fns";
import { Op } from "sequelize";
import Enrollment from "../models/Enrollment.js";
import Plan from "../models/Plan.js";

class DashboardController {
  async index(_request, response) {
    const today = new Date();

    const currentMonthStart = startOfMonth(today);
    const currentMonthEnd = endOfMonth(today);
    const lastMonthStart = startOfMonth(subMonths(today, 1));
    const lastMonthEnd = endOfMonth(subMonths(today, 1));

    const calcGrowth = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    try {
      const currentEnrollments = await Enrollment.findAll({
        where: {
          created_at: { [Op.between]: [currentMonthStart, currentMonthEnd] },
        },
        include: [{ model: Plan, as: "plan", attributes: ["value"] }],
      });

      const lastEnrollments = await Enrollment.findAll({
        where: {
          created_at: { [Op.between]: [lastMonthStart, lastMonthEnd] },
        },
        include: [{ model: Plan, as: "plan", attributes: ["value"] }],
      });

      const currentRevenue = currentEnrollments.reduce(
        (acc, curr) => acc + Number(curr.plan.value),
        0,
      );
      const lastRevenue = lastEnrollments.reduce(
        (acc, curr) => acc + Number(curr.plan.value),
        0,
      );

      const currentExpired = await Enrollment.count({
        where: {
          end_date: { [Op.between]: [currentMonthStart, currentMonthEnd] },
        },
      });
      const lastExpired = await Enrollment.count({
        where: {
          end_date: { [Op.between]: [lastMonthStart, lastMonthEnd] },
        },
      });

      const totalActiveNow = await Enrollment.count({
        where: { end_date: { [Op.gt]: today } },
      });

      return response.status(200).json({
        activeStudents: {
          total: totalActiveNow,
          newThisMonth: currentEnrollments.length,
          growth: calcGrowth(currentEnrollments.length, lastEnrollments.length),
        },
        revenue: {
          total: currentRevenue,
          growth: calcGrowth(currentRevenue, lastRevenue),
        },
        expired: {
          total: currentExpired,
          growth: calcGrowth(currentExpired, lastExpired),
        },
      });
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }
}

export default new DashboardController();
