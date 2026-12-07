import { Router } from "express";
import multer from "multer";
import BusinessHoursController from "./app/controllers/BusinessHoursController.js";
import DashboardController from "./app/controllers/DashboardController.js";
import EnrollmentController from "./app/controllers/EnrollmentController.js";
import GymStatusController from "./app/controllers/GymStatusController.js";
import PlanController from "./app/controllers/PlanController.js";
import ProfileController from "./app/controllers/ProfileController.js";
import SessionController from "./app/controllers/SessionController.js";
import SpecialHoursController from "./app/controllers/SpecialHoursController.js";
import UserController from "./app/controllers/UserController.js";
import adminMiddleware from "./app/middleware/admin.js";
import authMiddleware from "./app/middleware/auth.js";
import specialHoursValidator from "./app/middleware/specialHoursValidator.js";
import multerConfig from "./config/multer.cjs";

const routes = new Router();

const upload = multer(multerConfig);

// === ROTA LOGIN ===
routes.post("/sessions", SessionController.store);

// === ROTAS PARA CADASTRAR USUÁRIO ===
routes.post("/users", upload.single("file"), UserController.store);

// === ROTA PARA CRIAR NÚMERO DA MATRÍCULA  ===
routes.post("/enrollments", EnrollmentController.store);

// === ROTAS PARA BUSCAR TODOS OS PLANOS ===
routes.get("/plans", PlanController.index);

// === TODAS AS ROUTAS NECESSITAM DE AUTENTICAÇÃO ===
routes.use(authMiddleware);

// === ROTA PARA BUSCAR TODOS ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.get("/gym_status", GymStatusController.index);
routes.get("/business_hours", BusinessHoursController.index);

// === ROTAS PARA BUSCAR ESPECÍFICO ( AUTENTICAÇÃO NECESSÁRIA ) ===
routes.get("/profile", ProfileController.show);
routes.get("/enrollments/me", EnrollmentController.show);
routes.get("/plans/:id", PlanController.show);

// === ROTAS PARA ATUALIZAR ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.put("/profile", ProfileController.update);

// === TODAS AS ROTAS NECESSITAM DE PERMISSÀO DE ADMIN ===
routes.use(adminMiddleware);

// === ROTAS PARA CRIAR ( AUTENTICAÇÃO NECESSÁRIA ) ===
routes.post("/plans", PlanController.store);
routes.post("/business_hours", BusinessHoursController.store);
routes.post(
  "/special_hours",
  specialHoursValidator,
  SpecialHoursController.store,
);

// === ROTAS PARA BUSCAR TODOS (AUTENTICAÇÃO NECESSÁRIA ) ===
routes.get("/users", UserController.index);
routes.get("/enrollments", EnrollmentController.index);
routes.get("/dashboard", DashboardController.index);
routes.get("/special_hours", SpecialHoursController.index);

// === ROTA PARA BUSCAR ESPECÍFICO ===
routes.get("/users/search", UserController.show);
routes.get("/enrollments/search", EnrollmentController.search);

// === ROTAS PARA ATUALIZAR ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.put("/users/:id", UserController.update);
routes.put("/plans/:id", PlanController.update);
routes.put("/enrollments/:id", EnrollmentController.update);
routes.put("/gym_status", GymStatusController.update);

// === ROTAS PARA DELETAR ( AUTENTICAÇÃO ADMIN NECESSÁRIA ) ===
routes.delete("/users/bulk", UserController.bulkDelete);
routes.delete("/users/:id", UserController.delete);
routes.delete("/plans/:id", PlanController.delete);
routes.delete("/enrollments/:id", EnrollmentController.delete);

export default routes;
