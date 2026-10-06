import { Router } from 'express';
import multer from 'multer';
import EnrollmentController from './app/controllers/EnrollmentController.js';
import PlanController from './app/controllers/PlanController.js';
import ProfileController from './app/controllers/ProfileController.js';
import SessionController from './app/controllers/SessionController.js';
import UserController from './app/controllers/UserController.js';
import adminMiddleware from './app/middleware/admin.js';
import authMiddleware from './app/middleware/auth.js';
import multerConfig from './config/multer.cjs';

const routes = new Router();

const upload = multer(multerConfig);

// === ROTA LOGIN ===
routes.post('/sessions', SessionController.store);

// === ROTAS PARA CADASTRAR USUÁRIO ===
routes.post('/users', upload.single('file'), UserController.store);

// === ROTA PARA CRIAR NÚMERO DA MATRÍCULA  ===
routes.post('/enrollments', EnrollmentController.store);

// === ROTAS PARA BUSCAR TODOS OS PLANOS ===
routes.get('/plans', PlanController.index);

// === TODAS AS ROUTAS NECESSITAM DE AUTENTICAÇÃO ===
routes.use(authMiddleware);

// === ROTA PARA BUSCAR USUÁRIO ESPECÍFICO ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.get('/profile', ProfileController.show);

// === ROTAS PARA ATUALIZAR ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.put('/profile', ProfileController.update);

// === ROTA PARA BUSCAR PLANO ESPECÍFICO ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.get('/plans/:id', PlanController.show);

// === TODAS AS ROTAS NECESSITAM DE PERMISSÀO DE ADMIN ===
routes.use(adminMiddleware);

// === ROTAS PARA CRIAR ( AUTENTICAÇÃO NECESSÁRIA ) ===
routes.post('/plans', PlanController.store);

// === ROTAS PARA BUSCAR TODOS (AUTENTICAÇÃO NECESSÁRIA ) ===
routes.get('/users', UserController.index);
routes.get('/enrollments', EnrollmentController.index);

// === ROTAS PARA BUSCAR ESPECÍFICO ( AUTENTICAÇÃO NECESSÁRIA ) ===
routes.get('/enrollments/:registration_number', EnrollmentController.show);

// === ROTAS PARA ATUALIZAR ( AUTENTICAÇÃO  NECESSÁRIA ) ===
routes.put('/users/:id', UserController.update);
routes.put('/plans/:id', PlanController.update);

// === ROTAS PARA DELETAR ( AUTENTICAÇÃO ADMIN NECESSÁRIA ) ===
routes.delete('/users/:id', UserController.delete);
routes.delete('/plans/:id', PlanController.delete);
routes.delete('/enrollments/:registration_number', EnrollmentController.delete);

export default routes;
