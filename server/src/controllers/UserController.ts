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

        //Register first dev
        if(type==='dev'){
            const selectedAllUsersDev = await db('user')
                .where('user.type','=', 'dev');
            if(selectedAllUsersDev.length===0){
                const objDev = {
                    "name": "admin",
                    "email": "",
                    "username": "admin123",
                    "password": "admin123",
                    "phone": "",
                    "type": "dev",
                    "image_url": "https://www.iconfinder.com/data/icons/small-n-flat/24/user-alt-512.png"
                };
        
                const salt = bcrypt.genSaltSync(10);
                const hash = bcrypt.hashSync(objDev.password, salt);
        
                let trx = await db.transaction();
        
                try{
                    await trx('user').insert({
                        username: objDev.username,
                        name: objDev.name,
                        email: objDev.email,
                        password: hash,
                        phone: objDev.phone,
                        type: objDev.type,
                        image_url: objDev.image_url
                    });
                    
                    await trx('history').insert({
                        username: 'System',
                        action: 'ADD USER '+objDev.username
                    })
        
                    await trx.commit();
                }catch(err){
                    await trx.rollback();
                }
            }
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

        selectedUsers[0].password = undefined;

        return response.status(201).json({"error": 0, "pk": "username","user": selectedUsers[0]});
    }

    async getAllUsersData(request: Request, response: Response){
        const {user, password, columnOrder, order, textSearch, filter, exact} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined || order===undefined || textSearch===undefined || filter===undefined){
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

        let selectedAllUsers = {};
        //Access denied
        if(selectedUsers[0].type === 'admin'){
            if(exact==='true'){
                selectedAllUsers = await db('user')
                    .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                    .where('user.username', '=', textSearch as string);
                return response.status(201).json({"error": 0, "pk": "username", "user": selectedAllUsers});
            }else if(filter==='all'){
                selectedAllUsers = await db('user')
                    .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                    .where('user.type', '=', 'user')
                    .where('user.username', 'like', '%'+textSearch+'%')
                    .orWhere('user.name', 'like', '%'+textSearch+'%')
                    .orWhere('user.email', 'like', '%'+textSearch+'%')
                    .orWhere('user.phone', 'like', '%'+textSearch+'%')
                    .orWhere('user.type', 'like', '%'+textSearch+'%')
                    .orderBy(columnOrder as string, order as string);
            }else{
                selectedAllUsers = await db('user')
                    .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                    .where('user.type', '=', 'user')
                    .where('user.'+filter, 'like', '%'+textSearch+'%')
                    .orderBy(columnOrder as string, order as string);
            }
        }else if(selectedUsers[0].type === 'dev'){
            if(exact==='true'){
                selectedAllUsers = await db('user')
                    .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                    .where('user.username', '=', textSearch as string);
                return response.status(201).json({"error": 0, "pk": "username", "user": selectedAllUsers});
            }else if(filter==='all'){
                selectedAllUsers = await db('user')
                    .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                    .where('user.username', 'like', '%'+textSearch+'%')
                    .orWhere('user.name', 'like', '%'+textSearch+'%')
                    .orWhere('user.email', 'like', '%'+textSearch+'%')
                    .orWhere('user.phone', 'like', '%'+textSearch+'%')
                    .orWhere('user.type', 'like', '%'+textSearch+'%')
                    .orderBy(columnOrder as string, order as string);
            }else{
                selectedAllUsers = await db('user')
                    .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                    .where('user.'+filter, 'like', '%'+textSearch+'%')
                    .orderBy(columnOrder as string, order as string);
            }
        }else if(selectedUsers[0].username===user){
            selectedAllUsers = await db('user')
                .select('user.username', 'user.name', 'user.email', 'user.phone', 'user.type', 'user.image_url')
                .where('user.username', '=', textSearch as string);
            return response.status(201).json({"error": 0, "pk": "username", "user": selectedAllUsers});
        }else{
            return response.status(200).json({"error": 2});
        }

        return response.status(201).json({"error": 0, "pk": "username","users": selectedAllUsers});
    }

    async deleteUser(request: Request, response: Response){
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

        const userToDelete = await db('user')
            .where('username', '=', pktodel as string);

        if(userToDelete.length===0){
            return response.status(200).json({"error": 1});
        }

        //Access denied
        if(selectedUsers[0].type === 'admin' && userToDelete[0].type === 'user'){
            //remove
            await db('user')
                .where('username', '=', pktodel as string)
                .del();

            await db('offer')
                .where('provider', '=', pktodel as string)
                .del();
        }else if(selectedUsers[0].type === 'dev'){
            //remove
            await db('user')
                .where('username', '=', pktodel as string)
                .del();

            await db('offer')
                .where('provider', '=', pktodel as string)
                .del();
        }else{
            return response.status(200).json({"error": 2});
        }

        await db('history').insert({
            username: user,
            action: 'DEL USER '+pktodel
        })

        return response.status(201).json({"error": 0});
    }

    async register(request: Request, response: Response){
        const {
            name,
            email,
            username,
            password,
            phone,
            type,
            image_url,
            adminuser,
            adminpass
        } = request.body;

        //If something is wrong with the data
        if(image_url===undefined || type===undefined || name===undefined || email===undefined || username===undefined || password===undefined || phone===undefined || username.length<6 || password.length<6 || phone.length<8 || email.length<5 || name.length===0){
            return response.status(400).send();
        }

        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(password, salt);
        
        //Verify if type of user is dev
        if(type!=='admin' && type!=='user' && type!=='dev'){
            return response.status(200).json({"error": 1});
        }else if(type==='dev' || type==='admin'){

            const selectedUsers = await db('user')
                .where('username', '=', adminuser as string);

            let db_password = ''
            //Pick hash password
            if(selectedUsers.length!==0){
                db_password = selectedUsers[0].password
            }

            //Nothing returned or password is wrong
            if(selectedUsers.length===0 || !bcrypt.compareSync(adminpass, db_password)){
                return response.status(200).json({"error": 1});
            }

            //Access denied
            if(selectedUsers[0].type !== 'dev'){
                return response.status(200).json({"error": 2});
            }
        }

        let trx = await db.transaction();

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

            await trx('history').insert({
                username: adminuser? adminuser : '_',
                action: 'ADD USER '+username
            })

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

    async alterUser(request: Request, response: Response){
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
        if(selectedUsers[0].type === 'user' && user!==valuePk){
            return response.status(200).json({"error": 2});
        }else{
            const selectedUsersToChange = await db('user')
                .where('username', '=', valuePk as string);
            if(selectedUsers[0].type === 'admin' && selectedUsersToChange[0].type === 'dev'){
                return response.status(200).json({"error": 2});
            }
        }
    
        let trx = await db.transaction();

        try{
            //alter column set
            if(change!=='password'){
                await trx('user')
                    .where('username', '=', valuePk as string)
                    .update({[change]: valueChange});

                await trx('history').insert({
                    username: user,
                    action: 'CHANGE USER/'+change+' TO '+valueChange
                })
            }else{
                const salt = bcrypt.genSaltSync(10);
                const hash = bcrypt.hashSync(valueChange, salt);

                await trx('user')
                    .where('username', '=', valuePk as string)
                    .update({[change]: hash});
                
                    
                await trx('history').insert({
                    username: user,
                    action: 'CHANGE USER/password'
                })
            }

            if(change==='username'){
                await trx('offer')
                    .where('provider', '=', valuePk as string)
                    .update({'provider': valueChange});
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