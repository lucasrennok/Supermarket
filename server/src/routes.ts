import express from 'express';
import UserController from './controllers/UserController';

const routes = express.Router();
const userController = new UserController();

//Here are the routes that can be accessed
routes.post('/register', userController.register);
routes.get('/login', userController.login);

export default routes;
