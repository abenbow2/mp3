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
            var whereCommand = {};
            var sortCommand = {};
            var limit = 100;
            var skip = 0;
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
            if (req.query.where) {
                whereCommand = JSON.parse(req.query.where);
            }
            if (req.query.limit) {
                limit = parseInt(req.query.limit);
            }
            if (req.query.skip) {
                skip = parseInt(req.query.skip);
            }
            if (req.query.count && req.query.count == true) {
                const countUsersList = await User.find(whereCommand).select(selection).sort(sortCommand).skip(Number(skip)).limit(Number(limit));
                res.status(200).json({message: "OK", data: countUsersList.length});
            }
            if (req.query.sort) {
                sortCommand = JSON.parse(req.query.sort);
                const usersList = await User.find(whereCommand).select(selection).sort(sortCommand).skip(Number(skip)).limit(Number(limit));
                res.status(200).json(usersList);
            } else {
                const usersList = await User.find(whereCommand).select(selection).skip(Number(skip)).limit(Number(limit));
                res.status(200).json(usersList);
            }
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
            var whereCommand = {};
            var sortCommand = {};
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
            if (req.query.sort) {
                sortCommand = JSON.parse(req.query.sort);
            }
            if (req.query.where) {
                whereCommand = JSON.parse(req.query.where);
                const foundUser = await User.findOne(whereCommand).select(selection).sort(sortCommand);
                res.status(200).json({
                    message: "OK",
                    data: {
                        _id: foundUser.id,
                        email: foundUser.email,
                        name: foundUser.name
                    }
                });
            }
           
            const foundUser = await User.findOne({_id: userID}).select(selection).sort(sortCommand);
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
                    const nameExists = User.findOne({name: req.body.name});
                    if (!nameExists || req.body.name === foundUser.name) {
                        // someone does not have this name already OR it belongs to the user anyways
                        foundUser.name = req.body.name;
                    } // } else if (typeof(nameExists.name) != typeof(foundUser.name)) {
                    //     res.status(400).json({ message: `${typeof(nameExists.name)} != ${typeof(foundUser.name)} != ${typeof(req.body.name)}` });
                    // }
                    else {
                        res.status(400).json({ message: "User with name exists." });
                    }
                    
                }
                if (req.body.email) {
                    const emailExists = User.findOne({email: req.body.email});
                    if (!emailExists || req.body.email === foundUser.email) {
                        foundUser.email = req.body.email;
                    } else {
                        res.status(400).json({ message: "User with email exists." });
                    }
                }
                if (req.body.pendingTasks) {
                    // need to sort through pending tasks
                    foundUser.pendingTasks = req.body.pendingTasks;
                }

                // need to add updated tasks

                await foundUser.save();
                res.status(200).json({
                message: "OK",
                data: {
                    _id: foundUser.id,
                    email: foundUser.email,
                    name: foundUser.name,
                    pendingTasks: foundUser.pendingTasks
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
            const userID = req.params.id;
            var selection = "";
            var whereCommand = {};
            var sortCommand = {};
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
            if (req.query.sort) {
                sortCommand = JSON.parse(req.query.sort);
            }
            if (req.query.where) {
                whereCommand = JSON.parse(req.query.where);
                const foundUser = await User.findOneAndDelete(whereCommand).select(selection).sort(sortCommand);
                res.status(200).json({
                    message: "OK",
                    data: {
                        _id: foundUser.id,
                        email: foundUser.email,
                        name: foundUser.name
                    }
                });
            }
           
            const foundUser = await User.findOneAndDelete({_id: userID}).select(selection).sort(sortCommand);
            res.status(204).json({ message: "User deleted" });
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    return router;
}