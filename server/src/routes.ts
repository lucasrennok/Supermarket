import express from 'express';
import UserController from './controllers/UserController';
import CategoryController from './controllers/CategoryController';
import ProductController from './controllers/ProductController'
import OfferController from './controllers/OfferController';
import HistoryController from './controllers/HistoryController';

const routes = express.Router();
const userController = new UserController();
const categoryController = new CategoryController();
const productController = new ProductController();
const offerController = new OfferController();
const historyController = new HistoryController();

//Here are the routes that can be accessed
routes.post('/register', userController.register);
routes.get('/login', userController.login);

routes.post('/createcategory', categoryController.create);
routes.get('/getcategory', categoryController.getAllCategoriesData);
routes.get('/getallcategory', categoryController.get);
// routes.post('/altercategory', categoryController.alterCategory);
routes.delete('/deletecategory', categoryController.deleteCategory);

routes.get('/getuser', userController.getAllUsersData);
routes.post('/alteruser', userController.alterUser);
routes.delete('/deleteuser', userController.deleteUser);

routes.get('/getproduct', productController.getAllProductsData);
routes.post('/createproduct', productController.create);
// routes.post('/alterproduct', productController.alterProduct);
routes.delete('/deleteproduct', productController.deleteProduct);

routes.get('/getoffer', offerController.getAllOffersData);
routes.get('/getmyoffer', offerController.getOfferPrivilegeUser);
routes.post('/createoffer', offerController.create);
// routes.post('/alteroffer', productController.alterOffer);
routes.delete('/deleteoffer', offerController.deleteOffer);

routes.get('/gethistory', historyController.getHistory);

export default routes;
