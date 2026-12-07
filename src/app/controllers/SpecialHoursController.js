import SpecialHours from "../models/SpecialHours.js";

class SpecialHoursController {
  async store(request, response) {
    try {
      const { date, description, is_closed, open_time, close_time } =
        request.body;

      if (!is_closed && open_time && close_time && open_time >= close_time) {
        return response.status(400).json({
          error:
            "The opening time cannot be later than or equal to the closing time.",
        });
      }

      const formattedData = {
        date,
        description,
        is_closed: is_closed || false,
        open_time: is_closed ? null : open_time,
        close_time: is_closed ? null : close_time,
      };

      let specialHour = await SpecialHours.findOne({ where: { date } });

      if (specialHour) {
        await specialHour.update(formattedData);
      } else {
        specialHour = await SpecialHours.create(formattedData);
      }

      return response.status(200).json(specialHour);
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }

  async index(_request, response) {
    try {
      const specialHours = await SpecialHours.findAll({
        order: [["date", "ASC"]],
      });
      return response.status(200).json(specialHours);
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }
}

export default new SpecialHoursController();
