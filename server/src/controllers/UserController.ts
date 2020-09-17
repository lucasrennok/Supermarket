import {Request, Response} from 'express';
import db from "../database/connections";

//Controller to create files with an ID and send data of an ID
export default class UserController{

    //Get all the files with the respective ID 
    async login(request: Request, response: Response){
        const {user, password} = request.query;

        const selectedUsers = await db('user')
            .where('user', '=', user as string)
            .where('password', '=', password as string);

        if(selectedUsers.length===0){
            return response.status(201).json({"error": 1});
        }
        return response.status(201).json(selectedUsers[0]);
    }

    //Create user
    async register(request: Request, response: Response){
        const {
            name,
            email,
            username,
            password,
            phone
        } = request.body;

        let trx = await db.transaction();
        
        try{
            //Insert into 'files' table
            await trx('files').insert({
                name,
                email,
                username,
                password,
                phone
            });

            await trx.commit();

            return response.status(201).send();
        }catch(err){
            await trx.rollback();
    
            return response.status(400).json({
                error: "Unexpected error while creating the id url."
            })
        }
    }
}