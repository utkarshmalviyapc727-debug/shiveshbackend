const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://sol:sol@solcluster.mlf3s1h.mongodb.net/?appName=solcluster";

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.error('MongoDB Connection Error:', err));

app.get('/', (req, res) => {
    res.send('Sol Backend is running...');
});

app.post('/api/users/signup', async (req, res) => {
    try {
        const { firebaseId, email, username } = req.body;
        let user = await User.findOne({ firebaseId });
        if (user) return res.status(200).json(user);

        user = new User({ firebaseId, email, username });
        await user.save();
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/users/login', async (req, res) => {
    try {
        const { firebaseId } = req.body;
        const user = await User.findOne({ firebaseId });
        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: 'User not found in MongoDB' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/users/:firebaseId', async (req, res) => {
    try {
        const user = await User.findOne({ firebaseId: req.params.firebaseId });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/users/:firebaseId', async (req, res) => {
    try {
        const { username, dob, email } = req.body;
        // Use findOneAndUpdate with upsert: true to create if not exists
        const user = await User.findOneAndUpdate(
            { firebaseId: req.params.firebaseId },
            { $set: { username, dob, email } },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/users/:firebaseId/points', async (req, res) => {
    try {
        const { points } = req.body;
        const user = await User.findOneAndUpdate(
            { firebaseId: req.params.firebaseId },
            { $inc: { points: points } },
            { new: true }
        );
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/users/:firebaseId/progress', async (req, res) => {
    try {
        const { courseId, progress, lastLesson } = req.body;

        let user = await User.findOne({ firebaseId: req.params.firebaseId });
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.lastOpenedCourseId = courseId;

        const courseIndex = user.enrolledCourses.findIndex(c => c.courseId === courseId);
        if (courseIndex > -1) {
            if (progress > user.enrolledCourses[courseIndex].progress) {
                user.enrolledCourses[courseIndex].progress = progress;
            }
            user.enrolledCourses[courseIndex].lastLesson = lastLesson;
        } else {
            user.enrolledCourses.push({ courseId, progress, lastLesson });
        }

        await user.save();
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
