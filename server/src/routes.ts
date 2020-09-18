import express from 'express';
import UserController from './controllers/UserController';
import AdminController from './controllers/AdminController';

const routes = express.Router();
const userController = new UserController();
const adminController = new AdminController();

//Here are the routes that can be accessed
routes.post('/register', userController.register);
routes.get('/login', userController.login);

// routes.post('/loginadmin', adminController.register);
routes.get('/loginadmin', adminController.login);


export default routes;
