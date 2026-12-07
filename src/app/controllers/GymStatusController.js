import GymStatus from "../models/GymStatus.js";

class GymStatusController {
  async index(_request, response) {
    const [gymStatus] = await GymStatus.findOrCreate({
      where: { id: 1 },
      defaults: { status: "vazia" },
    });

    return response.status(200).json(gymStatus);
  }

  async update(request, response) {
    try {
      const { status } = request.body;

      if (!["vazia", "moderada", "cheia"].includes(status)) {
        return response.status(400).json({ message: "Invalidate status" });
      }

      const [gymStatus] = await GymStatus.findOrCreate({
        where: { id: 1 },
        defaults: { status: "vazia" },
      });

      await gymStatus.update({ status });

      return response.status(200).json(gymStatus);
    } catch (err) {
      return response.status(500).json({ error: err.errors });
    }
  }
}

export default new GymStatusController();
