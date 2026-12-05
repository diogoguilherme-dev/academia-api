import Sequelize, { Model } from "sequelize";

class GymStatus extends Model {
  static init(sequelize) {
    super.init(
      {
        id: {
          primaryKey: true,
          type: Sequelize.INTEGER,
          defaultValue: 1,
        },
        status: Sequelize.STRING,
      },
      {
        sequelize,
        tableName: "gym_status",
      },
    );

    return this;
  }
}

export default GymStatus;
