// Load required packages
var mongoose = require('mongoose');

// Define our user schema
var UserSchema = new mongoose.Schema({
    name: {type : String, required : [true, "name is required"], unique: true },
    email: {type : String, required : [true, "email is required"], unique: true },
    pendingTasks: [String],
    dateCreated: {type: Date, default: Date.now} 
});

// Export the Mongoose model
const User = mongoose.model('User', UserSchema);
module.exports = User;
