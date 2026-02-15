import mongoose from "mongoose";
import dotenv from "dotenv";
import Event from "./models/Event.js";
import User from "./models/User.js";

dotenv.config();

const seedEvents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // 1️⃣ Clear old data
    await Event.deleteMany();
    await User.deleteMany();
    console.log("Existing events and users removed");

    // 2️⃣ Create dummy organizers
    const organizersData = [
      { name: "Bellcorp", email: "bellcorp@example.com", password: "password123" },
      { name: "Startup India", email: "startupindia@example.com", password: "password123" },
      { name: "Google Devs", email: "googledevs@example.com", password: "password123" },
      { name: "Live Nation", email: "livenation@example.com", password: "password123" },
      { name: "NASSCOM", email: "nasscom@example.com", password: "password123" },
    ];

    const organizers = await User.insertMany(organizersData);
    console.log("Organizers created:", organizers.map(u => u.name));

    // 3️⃣ Create dummy events and assign different organizers
    const dummyEvents = [
      {
        name: "Tech Conference 2026",
        organizer: organizers[0]._id,
        location: "Hyderabad",
        date: new Date("2026-03-10"),
        description: "A full stack development conference",
        capacity: 200,
        category: "Technology",
      },
      {
        name: "Startup Meetup",
        organizer: organizers[1]._id,
        location: "Bangalore",
        date: new Date("2026-04-05"),
        description: "Networking event for startup founders",
        capacity: 150,
        category: "Business",
      },
      {
        name: "AI & ML Workshop",
        organizer: organizers[2]._id,
        location: "Chennai",
        date: new Date("2026-02-20"),
        description: "Hands-on AI & Machine Learning workshop",
        capacity: 100,
        category: "Technology",
      },
      {
        name: "Music Fest 2026",
        organizer: organizers[3]._id,
        location: "Mumbai",
        date: new Date("2026-05-01"),
        description: "Live music concert with top artists",
        capacity: 500,
        category: "Entertainment",
      },
      {
        name: "Career Guidance Seminar",
        organizer: organizers[4]._id,
        location: "Delhi",
        date: new Date("2026-01-25"),
        description: "Career opportunities in IT industry",
        capacity: 300,
        category: "Education",
      },
    ];

    await Event.insertMany(dummyEvents);
    console.log("Dummy events inserted successfully");

    process.exit();
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedEvents();