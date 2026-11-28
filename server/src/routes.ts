import express from 'express';
import UserController from './controllers/UserController';
import CategoryController from './controllers/CategoryController';
import ProductController from './controllers/ProductController';
import OfferController from './controllers/OfferController';
import HistoryController from './controllers/HistoryController';
import { authMiddleware } from './auth';

const routes = express.Router();
const userController = new UserController();
const categoryController = new CategoryController();
const productController = new ProductController();
const offerController = new OfferController();
const historyController = new HistoryController();

// ---- Públicas ----
routes.post('/login', userController.login);
routes.post('/register', userController.register); // faz a checagem de dev internamente
routes.get('/getallcategory', categoryController.get);
routes.get('/getcategory', categoryController.getAllCategoriesData);
routes.get('/getoffer', offerController.getAllOffersData);

// ---- Protegidas (exigem token) ----
routes.use(authMiddleware);

routes.post('/createcategory', categoryController.create);
routes.post('/altercategory', categoryController.alterCategory);
routes.delete('/deletecategory', categoryController.deleteCategory);

routes.get('/getuser', userController.getAllUsersData);
routes.post('/alteruser', userController.alterUser);
routes.delete('/deleteuser', userController.deleteUser);

routes.get('/getproduct', productController.getAllProductsData);
routes.post('/createproduct', productController.create);
routes.post('/alterproduct', productController.alterProduct);
routes.delete('/deleteproduct', productController.deleteProduct);

routes.post('/createoffer', offerController.create);
routes.post('/alteroffer', offerController.alterOffer);
routes.delete('/deleteoffer', offerController.deleteOffer);

routes.get('/gethistory', historyController.getHistory);

export default routes;
