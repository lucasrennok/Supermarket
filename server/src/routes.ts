import express from 'express';
import UserController from './controllers/UserController';
import AdminController from './controllers/AdminController';
import CategoryController from './controllers/CategoryController';

const routes = express.Router();
const userController = new UserController();
const adminController = new AdminController();
const categoryController = new CategoryController();

//Here are the routes that can be accessed
routes.post('/register', userController.register);
routes.get('/login', userController.login);

// routes.post('/loginadmin', adminController.register); //to register the first account
routes.get('/loginadmin', adminController.login);

routes.post('/category', categoryController.create);
routes.get('/category', categoryController.get);


export default routes;
