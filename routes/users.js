const User = require('../models/user.js');
//import User from '../models/user.js';

module.exports = function (router) {

    var userRoute = router.route('/users');
    var userIDRoute = router.route('/users/:id');

    // GET
    userRoute.get(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            var selection = "";
            var whereCommand = "";
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
            if (req.query.where) {
                whereCommand = JSON.parse(req.query.where);
            }
            const usersList = await User.find(whereCommand).select(selection);
            res.status(200).json(usersList);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });

    // POST
    userRoute.post(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            console.log(req.body);
            const newUser = await User.create({
                name: req.body.name,
                email: req.body.email
            });
            
            res.status(201).json({
                message: "OK",
                data: {
                    _id: newUser.id,
                    email: newUser.email,
                    name: newUser.name
                }
            });
        } catch (error) {
            res.status(400).json({ message: error.message, data: {} });
        }
    });

    userIDRoute.get(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            const userID = req.params.id;
            var selection = "";
            
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
           
            const foundUser = await User.findOne({_id: userID}).select(selection);
            res.status(200).json({
                message: "OK",
                data: {
                    _id: foundUser.id,
                    email: foundUser.email,
                    name: foundUser.name
                }
            });
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    userIDRoute.put(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            const userID = req.params.id;
            var selection = "";
            
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
           
            const foundUser = await User.findOne({_id: userID}).select(selection);
            if (foundUser) {
                if (req.body.name) {
                    foundUser.name = req.body.name;
                }
                if (req.body.email) {
                    foundUser.name = req.body.email;
                }

                await foundUser.save();
                res.status(200).json({
                message: "OK",
                data: {
                    _id: foundUser.id,
                    email: foundUser.email,
                    name: foundUser.name
                    }
                });
            } else {
                res.status(404).json({ message: "User not found." });
            }
            
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    userIDRoute.delete(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            res.status(200);
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    return router;
}