import {Request, Response} from 'express';
import db from "../database/connections";
import bcrypt from 'bcrypt';

export default class UserController{

    async login(request: Request, response: Response){
        const {user, password, type} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined || type===undefined){
            return response.status(400).send();
        }

        //Diferent from the default types
        if(type!=='admin' && type!=='user' && type!=='dev'){
            return response.status(200).json({"error": 1});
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

        //Access denied
        if(selectedUsers[0].type === 'user' && type!=='user'){
            return response.status(200).json({"error": 2});
        }else if(selectedUsers[0].type === 'admin' && type==='dev'){
            return response.status(200).json({"error": 2});
        }

        return response.status(201).json({"error": 0, "user": selectedUsers[0]});
    }

    async register(request: Request, response: Response){
        const {
            name,
            email,
            username,
            password,
            phone,
            type,
            image_url
        } = request.body;

        //If something is wrong with the data
        if(image_url===undefined || type===undefined || name===undefined || email===undefined || username===undefined || password===undefined || phone===undefined || username.length<6 || password.length<6 || phone.length<8 || email.length<5 || name.length===0){
            return response.status(400).send();
        }

        let trx = await db.transaction();

        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(password, salt);

        try{
            await trx('user').insert({
                username,
                name,
                email,
                password: hash,
                phone,
                type,
                image_url
            });

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            const selectedEmailNum = await db('user')
                .count('email as email')
                .where('email', '=', email as string)

            const selectedPhoneNum = await db('user')
                .count('phone as phone')
                .where('phone', '=', phone as string)

            const selectedUsernameNum = await db('user')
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