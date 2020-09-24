import express from 'express';
import UserController from './controllers/UserController';
import CategoryController from './controllers/CategoryController';

const routes = express.Router();
const userController = new UserController();
const categoryController = new CategoryController();

//Here are the routes that can be accessed
routes.post('/register', userController.register);
routes.get('/login', userController.login);

routes.post('/category', categoryController.create);
routes.get('/category', categoryController.get);

routes.get('/getusers', userController.getAllUsersData);
routes.get('/alterusers', userController.getAllUsersData);
routes.get('/deleteusers', userController.getAllUsersData);


export default routes;
