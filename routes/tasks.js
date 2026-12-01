const User = require('../models/user.js');
const Task = require('../models/task.js');

module.exports = function (router) {

    var taskRoute = router.route('/tasks');
    var taskIDRoute = router.route('/tasks/:id');

    taskRoute.get(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            var selection = "";
            var whereCommand = {};
            var sortCommand = {};
            var limit = 100;
            var skip = 0;
            var tasksList = [];
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
            if (req.query.limit) {
                limit = parseInt(req.query.limit);
            }
            if (req.query.sort) {
                sortCommand = JSON.parse(req.query.sort);
            }
            if (req.query.skip) {
                skip = parseInt(req.query.skip);
            }
            if (req.query.where) {
                whereCommand = JSON.parse(req.query.where);
                const newTasksList = await Task.find(whereCommand).select(selection).sort(sortCommand).skip(skip).limit(Number(limit));
                res.status(200).json({ message: `${typeof(tasksList)} vs ${typeof(newTasksList)}`, data: newTasksList});
            } else {
                const newTasksList = await Task.find({}).select(selection).sort(sortCommand).skip(skip).limit(Number(limit));
                res.status(200).json({ message: `${typeof(tasksList)} vs ${typeof(newTasksList)}`, data: newTasksList});
            }
            if (req.query.count && req.query.count == true) {
                res.status(200).json({ message: `${tasksList.length}`});
            }
            res.status(200).json(tasksList);         
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });
    taskRoute.post(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            const newTask = await Task.create({
                name: req.body.name,
                deadline: req.body.deadline,
                description: req.body.description,
                assignedUser: req.body.assignedUser,
                assignedUserName: req.body.assignedUserName
            });
            
            res.status(201).json({
                message: "OK",
                data: {
                    _id: newTask.id,
                    name: newTask.name,
                    description: newTask.description,
                    assignedUser: newTask.assignedUser,
                    assignedUserName: newTask.assignedUserName
                }
            });
        } catch (error) {
            res.status(400).json({ message: error.message, data: {} });
        }
    });

    taskIDRoute.get(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            const taskID = req.params.id;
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
                const foundTask = await Task.findOne(whereCommand).select(selection).sort(sortCommand);
                res.status(200).json({
                    message: "OK",
                    data: {
                        _id: foundTask.id,
                        name: foundTask.name,
                        description: foundTask.description,
                        deadline: foundTask.deadline,
                        assignedUser: foundTask.assignedUser,
                        assignedUserName: foundTask.assignedUserName
                    }
                });
            }
           
            const foundTask = await Task.findOne({_id: taskID}).select(selection).sort(sortCommand);
            res.status(200).json({
                message: "OK",
                data: {
                    _id: foundTask.id,
                    name: foundTask.name,
                    description: foundTask.description,
                    deadline: foundTask.deadline,
                    assignedUser: foundTask.assignedUser,
                    assignedUserName: foundTask.assignedUserName
                }
            });
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    taskIDRoute.put(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        
        try {
            const taskID = req.params.id;
            var selection = "";
            
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
           
            const foundTask = await Task.findOne({_id: taskID}).select(selection);
            if (foundTask) {
                if (req.body.name) {
                    const nameExists = Task.findOne({name: req.body.name});
                    if (!nameExists || req.body.name == foundTask.name) {
                        foundTask.name = req.body.name;
                    } else {
                        res.status(400).json({ message: "Task with name exists." });
                    }
                    
                }
                if (req.body.description) {
                    foundTask.description = req.body.description;
                }
                if (req.body.completed) {
                    if (!(req.body.completed == foundTask.completed)) {
                        if (req.body.completed) {
                            // now completed!
                            // const owningUser = User.findOneAndUpdate({_id: assignedUser}, {$pull: {pendingTasks: {_id: taskID }}}, { safe: true, multi: false });
                            const owningUser = await User.findById(assignedUser);
                            owningUser.pendingTasks.pull(taskID);
                            await owningUser.save();

                        } else {
                            // back to false!
                            const owningUser = await User.findById(assignedUser);
                            owningUser.pendingTasks.push(taskID);
                            await owningUser.save();
                        }
                        
                    }
                }
                if (req.body.assignedUser) {
                    foundTask.assignedUser = req.body.assignedUser;
                    await foundTask.save();
                }
                if (req.body.assignedUserName) {
                    foundTask.assignedUserName = req.body.assignedUserName;
                    const validUser = User.findOne({_id: foundTask.assignedUser});
                    if (req.body.assignedUser == "") {
                        foundTask.assignedUserName = "unassigned";
                    } else if (!validUser || validUser == {}) {
                        res.status(404).json({ message: "User does not exist." });
                    } 
                    else if ((req.body.assignedUserName != validUser.name) && (req.body.assignedUserName != "unassigned")) {
                        res.status(400).json({ message: `Username does not match. (${req.body.assignedUserName} vs ${validUser.name}), ${typeof(validUser)})` });
                    }
                }
                

                // need to add updated tasks

                await foundTask.save();
                res.status(200).json({
                    message: "OK",
                    data: {
                        _id: foundTask.id,
                        name: foundTask.name,
                        description: foundTask.description,
                        deadline: foundTask.deadline,
                        assignedUser: foundTask.assignedUser,
                        assignedUserName: foundTask.assignedUserName
                    }
                });
            } else {
                res.status(404).json({ message: "Task not found." });
            }
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    taskIDRoute.delete(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            const taskID = req.params.id;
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
                const foundTask = await Task.findOneAndDelete(whereCommand).select(selection).sort(sortCommand);
                res.status(204).json({ message: "Task deleted" });

                // need to update task lists of users!
            }
           
            const foundTask = await Task.findOneAndDelete({_id: taskID}).select(selection).sort(sortCommand);
            res.status(204).json({ message: "Task deleted" });
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    return router;
}