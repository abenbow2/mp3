// Load required packages
var mongoose = require('mongoose');

// Define our user schema
var TaskSchema = new mongoose.Schema({
    name: {type : String, required : [true, "name is required"]},
    description: {type : String, default : ""},
    deadline: {type: Date, default: Date.now, required : [true, "deadline is required"]},
    completed: {type: Boolean, default: false},
    assignedUser: {type: String, default: ""}, // The _id field of the user this task is assigned to - default ""
    assignedUserName: {type: String, default: "unassigned"},
    dateCreated: {type: Date, default: Date.now}
});

// Export the Mongoose model
const Task = mongoose.model('Task', TaskSchema);
module.exports = Task;
