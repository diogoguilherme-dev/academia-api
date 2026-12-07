import BusinessHours from "../models/BusinessHours.js";

class BusinessHoursController {
  async store(request, response) {
    try {
      const { weekday, open_time, close_time, is_closed } = request.body;

      if (weekday < 0 || weekday > 6) {
        return response
          .status(400)
          .json({ error: "The day of the week must be between 0 and 6" });
      }

      const [businessHour, created] = await BusinessHours.findOrCreate({
        where: { weekday },
        defaults: {
          open_time,
          close_time,
          is_closed: is_closed || false,
        },
      });

      if (!created) {
        await businessHour.update({
          open_time,
          close_time,
          is_closed: is_closed || false,
        });
      }

      return response.status(200).json(businessHour);
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }

  async index(_request, response) {
    try {
      const hours = await BusinessHours.findAll({
        order: [["weekday", "ASC"]],
      });

      return response.status(200).json(hours);
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }
}

export default new BusinessHoursController();
