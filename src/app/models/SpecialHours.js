import Sequelize, { Model } from "sequelize";

class SpecialHours extends Model {
  static init(sequelize) {
    super.init(
      {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.UUIDV4,
          primaryKey: true,
        },
        date: Sequelize.DATEONLY,
        description: Sequelize.STRING,
        is_closed: Sequelize.BOOLEAN,
        open_time: Sequelize.TIME,
        close_time: Sequelize.TIME,
      },
      {
        sequelize,
        tableName: "special_hours",
      },
    );

    return this;
  }
}

export default SpecialHours;
