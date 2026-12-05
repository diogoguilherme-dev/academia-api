import { Sequelize } from "sequelize";
import BusinessHours from "../app/models/BusinessHours.js";
import Enrollment from "../app/models/Enrollment.js";
import GymStatus from "../app/models/GymStatus.js";
import Plan from "../app/models/Plan.js";
import SpecialHours from "../app/models/SpecialHours.js";
import User from "../app/models/User.js";
import databaseConfig from "../config/database.cjs";

const models = [User, Plan, Enrollment, GymStatus, BusinessHours, SpecialHours];

class Database {
  constructor() {
    this.init();
  }

  init() {
    this.connection = new Sequelize(databaseConfig);
    models.map((model) => model.init(this.connection));

    models.forEach((model) => {
      if (model.associate) {
        model.associate(this.connection.models);
      }
    });
  }
}

export default new Database();
