import Sequelize, { Model } from "sequelize";

class BusinessHours extends Model {
  static init(sequelize) {
    super.init(
      {
        weekday: Sequelize.INTEGER,
        open_time: Sequelize.TIME,
        close_time: Sequelize.TIME,
        is_closed: Sequelize.BOOLEAN,
      },
      {
        sequelize,
        tableName: "business_hours",
      },
    );

    return this;
  }
}

export default BusinessHours;
