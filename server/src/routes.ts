import express from 'express';
import UserController from './controllers/UserController';

const routes = express.Router();
const userController = new UserController();

//Here are the routes that can be accessed
routes.post('/', userController.create);
routes.get('/', userController.index);

export default routes;
