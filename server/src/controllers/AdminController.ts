import {Request, Response} from 'express';
import db from "../database/connections";

export default class UserController{

    async login(request: Request, response: Response){
        const {user, password} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('admin')
            .select('admin.name', 'admin.email', 'admin.phone')
            .where('username', '=', user as string)
            .where('password', '=', password as string);

        if(selectedUsers.length===0){
            return response.status(200).json({"error": 1});
        }
        return response.status(201).json({"error": 0, "user": selectedUsers[0]});
    }

    async register(request: Request, response: Response){
        const {
            name,
            email,
            username,
            password,
            phone
        } = request.body;

        //If something is wrong with the data
        if(name===undefined || email===undefined || username===undefined || password===undefined || phone===undefined || username.length<6 || password.length<6 || phone.length<8 || email.length<5 || name.length===0){
            return response.status(400).send();
        }

        let trx = await db.transaction();
        
        try{
            await trx('admin').insert({
                username,
                name,
                email,
                password,
                phone
            });

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            const selectedEmailNum = await db('admin')
                .count('email as email')
                .where('email', '=', email as string)

            const selectedPhoneNum = await db('admin')
                .count('phone as phone')
                .where('phone', '=', phone as string)

            const selectedUsernameNum = await db('admin')
                .count('username as username')
                .where('username', '=', username as string)

            return response.status(200).json({
                "error": 1,
                "email": selectedEmailNum[0].email,
                "phone": selectedPhoneNum[0].phone,
                "username": selectedUsernameNum[0].username
            })
        }
    }
}