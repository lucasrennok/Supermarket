import express from 'express';
import UserController from './controllers/UserController';
import CategoryController from './controllers/CategoryController';
import ProductController from './controllers/ProductController'
import OfferController from './controllers/OfferController';

const routes = express.Router();
const userController = new UserController();
const categoryController = new CategoryController();
const productController = new ProductController();
const offerController = new OfferController();

//Here are the routes that can be accessed
routes.post('/register', userController.register);
routes.get('/login', userController.login);

routes.post('/createcategory', categoryController.create);
routes.get('/getsearchcategories', categoryController.getAllCategoriesData);
routes.get('/getcategories', categoryController.get);
// routes.get('/altercategory', categoryController.get);
// routes.get('/deletecategory', categoryController.get);

routes.get('/getusers', userController.getAllUsersData);
// routes.get('/alteruser', userController.getAllUsersData);
// routes.get('/deleteuser', userController.getAllUsersData);

routes.get('/getproducts', productController.getAllProductsData);
routes.get('/getmyproducts', productController.getProductPrivilegeUser);
routes.post('/createproduct', productController.create);
// routes.get('/alterproduct', productController.getAllUsersData);
// routes.get('/deleteproduct', productController.getAllUsersData);

routes.get('/getoffers', offerController.getAllOffersData);
routes.get('/getmyoffers', offerController.getOfferPrivilegeUser);
routes.post('/createoffer', offerController.create);
// routes.get('/alterproduct', productController.getAllUsersData);
// routes.get('/deleteproduct', productController.getAllUsersData);


export default routes;
