import {Request, Response} from 'express';
import db from "../database/connections";
import bcrypt from 'bcrypt';

export default class CategoryController{

    async get(request: Request, response: Response){
        const {} = request.query;

        const selectedCategories = await db('category');

        return response.status(201).json({"error": 0, "category": selectedCategories});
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
            return response.status(200).json({"error": 1});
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

            await trx.commit();

            return response.status(201).send();
        }catch(err){
            await trx.rollback();
    
            return response.status(400).send()
        }
    }
}