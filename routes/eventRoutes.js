const express = require("express")
const Event = require("../models/Event")
const Registration = require("../models/Registration")
const protect = require("../middleware/auth")

const router = express.Router()




// =======================
// CREATE EVENT (Protected)
// =======================
router.post('/', protect, async (req, res) => {
  try {
    const { name, location, date, description, capacity, category } = req.body

    if (!name || !location || !date || !capacity || !category) {
      return res.status(400).json({ message: 'All required fields must be filled' })
    }

    const event = await Event.create({
      name,
      location,
      date,
      description,
      capacity,
      category,
      organizer: req.user.id,
    })

    res.status(201).json({
      message: 'Event created successfully',
      event,
    })
  } catch (error) {
    console.error('CREATE EVENT ERROR 👉', error)
    res.status(500).json({ message: error.message })
  }
})

// =======================
// GET ALL EVENTS (Public)
// =======================
router.get('/', async (req, res) => {
  try {
    const events = await Event.find()
      .populate('organizer', 'name email')
      .sort({ date: 1 })

    res.json(events)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// =======================
// GET SINGLE EVENT (Public)
// =======================
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')

    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    res.json(event)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// =======================
// DELETE EVENT (Organizer only)
// =======================
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this event' })
    }

    await event.deleteOne()

    res.json({ message: 'Event deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})


// ===============================
// REGISTER USER FOR EVENT
// ===============================
router.post("/:eventId/register", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId)

    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    // Check capacity
    const count = await Registration.countDocuments({ event: event._id })
    if (count >= event.capacity) {
      return res.status(400).json({ message: "Event is full" })
    }

    // Register user
    const registration = await Registration.create({
      user: req.user.id,
      event: event._id,
    })

    res.status(201).json({
      message: "Successfully registered for event",
      registration,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Already registered for this event" })
    }
    res.status(500).json({ message: error.message })
  }
})

// ===================================
// GET REGISTERED USERS FOR AN EVENT
// ===================================
router.get("/event/:eventId/users", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId)

    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    // Optional: only organizer can view registered users
   

    const registrations = await Registration.find({
      event: req.params.eventId,
    }).populate("user", "name email")

    const users = registrations.map(reg => reg.user)

    res.json({
      event: event.name,
      totalRegistered: users.length,
      users,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
