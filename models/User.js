const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    firebaseId: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    username: { type: String, default: "Sol Explorer" },
    dob: { type: String, default: "" },
    points: { type: Number, default: 0 },
    lastOpenedCourseId: { type: String, default: "" },
    enrolledCourses: [
        {
            courseId: String,
            progress: { type: Number, default: 0 },
            lastLesson: String
        }
    ],
    createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('User', userSchema);
