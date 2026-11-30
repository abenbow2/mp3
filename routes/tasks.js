const User = require('../models/user.js');
const Task = require('../models/task.js');

module.exports = function (router) {

    var taskRoute = router.route('/tasks');
    var taskID = router.route('/tasks/:id');

    taskRoute.get(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            var selection = "";
            var whereCommand = "";
            var sortCommand = "";
            var limit = 100;
            if (req.query.select) {
                selection = JSON.parse(req.query.select);
            }
            if (req.query.where) {
                whereCommand = JSON.parse(req.query.where);
            }
            if (req.query.sort) {
                sortCommand = JSON.parse(req.query.sort);
            }
            if (req.query.limit) {
                limit = req.query.limit;
            }
            const tasksList = await Task.find(whereCommand).select(selection).sort(sortCommand).limit(limit);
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
                assignedUserName: req.body.assignedUserName,
            });
            
            res.status(201).json({
                message: "OK",
                data: {
                    _id: newTask.id,
                    name: newTask.name,
                    description: newTask.description,
                    assignedUser: newTask.assignedUser,
                    assignedUserName: newTask.assignedUserName,
                }
            });
        } catch (error) {
            res.status(400).json({ message: error.message, data: {} });
        }
    });

    taskID.get(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            res.status(200);
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    taskID.post(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            res.status(201);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    });

    taskID.put(async function (req, res) {
        // var connectionString = process.env.TOKEN;
        // res.json({ message: 'My connection string is ' + connectionString });
        try {
            res.status(200);
        } catch (error) {
            res.status(404).json({ message: error.message });
        }
    });

    taskID.delete(async function (req, res) {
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