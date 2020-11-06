import {Request, Response} from 'express';
import db from "../database/connections";
import bcrypt from 'bcrypt';

export default class CategoryController{

    async get(request: Request, response: Response){
        const {} = request.query;

        const selectedCategories = await db('category');

        return response.status(201).json({"error": 0, "pk": "name","category": selectedCategories});
    }

    async getAllCategoriesData(request: Request, response: Response){
        const {columnOrder, order, textSearch, filter, exact} = request.query;

        //If something is wrong with the data
        if(order===undefined || textSearch===undefined || filter===undefined){
            return response.status(400).send();
        }

        let selectedAllCategories = {};
        if(exact==='true'){
            selectedAllCategories = await db('category')
                .where('category.name', '=', textSearch as string);
            return response.status(201).json({"error": 0, "pk": "name", "category": selectedAllCategories});
        }else if(filter==='all'){
            selectedAllCategories = await db('category')
                .where('category.name', 'like', '%'+textSearch+'%')
                .orWhere('category.description', 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }else{
            selectedAllCategories = await db('category')
                .where('category.'+filter, 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }

        return response.status(201).json({"error": 0, "pk": "name", "categories": selectedAllCategories});
    }

    async deleteCategory(request: Request, response: Response){
        const {user, password, pktodel} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined || pktodel===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('user')
            .where('username', '=', user as string);

        let db_password = ''
        //Pick hash password
        if(selectedUsers.length!==0){
            db_password = selectedUsers[0].password
        }

        //Nothing returned or password is wrong
        if(selectedUsers.length===0 || !bcrypt.compareSync(password, db_password)){
            return response.status(200).json({"error": 1});
        }

        const categoryToDelete = await db('category')
            .where('name', '=', pktodel as string);

        if(categoryToDelete.length===0){
            return response.status(200).json({"error": 1});
        }

        //Access denied
        if(selectedUsers[0].type === 'admin' || selectedUsers[0].type === 'dev'){
            //remove
            const productsWithCategories = await db('product')
                .where('category', '=', pktodel as string);
            
            //del all offers that use the product
            productsWithCategories.forEach(async product => {
                await db('offer')
                    .where('product_id', '=', product.id)
                    .del();
            })

            await db('product')
                .where('category', '=', pktodel as string)
                .del();

            await db('category')
                .where('name', '=', pktodel as string)
                .del();
        }else{
            return response.status(200).json({"error": 2});
        }

        await db('history').insert({
            username: user,
            action: 'DEL CATEGORY '+pktodel
        })

        return response.status(201).json({"error": 0});
    }

    async create(request: Request, response: Response){
        const {
            name,
            description,
            username,
            password
        } = request.body;

        //If something is wrong with the data
        if(name===undefined || description===undefined || username===undefined || password===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('user')
            .where('username', '=', username as string);

        let db_password = ''
        //Pick hash password
        if(selectedUsers.length!==0){
            db_password = selectedUsers[0].password
        }

        //Nothing returned or password is wrong
        if(selectedUsers.length===0 || !bcrypt.compareSync(password, db_password)){
            return response.status(401).send();
        }

        //Access denied
        if(selectedUsers[0].type === 'user'){
            return response.status(401).send();
        }

        let trx = await db.transaction();
        
        try{
            await trx('category').insert({
                name,
                description
            });

            await trx('history').insert({
                username,
                action: 'ADD CATEGORY '+name
            })

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            return response.status(200).json({"error": 1})
        }
    }
    
    async alterCategory(request: Request, response: Response){
        const {
            valuePk,
            change,
            valueChange,
            user,
            pass
        } = request.body;

        //If something is wrong with the data
        if(valuePk===undefined || change===undefined || valueChange===undefined || user===undefined || pass===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('user')
            .where('username', '=', user as string);

        let db_password = ''
        //Pick hash password
        if(selectedUsers.length!==0){
            db_password = selectedUsers[0].password
        }

        //Nothing returned or password is wrong
        if(selectedUsers.length===0 || !bcrypt.compareSync(pass, db_password)){
            return response.status(200).json({"error": 1});
        }

        //Access denied
        if(selectedUsers[0].type === 'user'){
            return response.status(200).json({"error": 2});
        }
    
        let trx = await db.transaction();

        try{
            //alter column set
            await trx('category')
                .where('name', '=', valuePk as string)
                .update({[change]: valueChange});

            if(change==='name'){
                await trx('product')
                    .where('category', '=', valuePk as string)
                    .update({'category': valueChange});
            }

            if(change!=='description'){
                await trx('history').insert({
                    username: user,
                    action: 'CHANGE CATEGORY='+valuePk+'/'+change+' TO '+valueChange
                })
            }else{
                await trx('history').insert({
                    username: user,
                    action: 'CHANGE CATEGORY='+valuePk+'/'+change
                })
            }

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            return response.status(200).json({
                "error": 1
            })
        }
    }
}