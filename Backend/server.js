const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

// ==========================================
// 1. DATABASE CONNECTION
// ==========================================
const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bookez";
mongoose.connect(mongoURI)
  .then(() => console.log("✅ BookEZ MongoDB Connected Successfully"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));


// ==========================================
// 2. SCHEMAS & MODELS
// ==========================================
const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  location: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}));

const Movie = mongoose.model('Movie', new mongoose.Schema({
  movie_name: { type: String, required: true },
  genre: { type: String },
  duration: { type: String },
  language: { type: String },
  release_date: { type: Date },
  description: { type: String },
  poster_url: { type: String }, // <-- CHANGED THIS
  rating: { type: Number }
}));

const Theatre = mongoose.model('Theatre', new mongoose.Schema({
  theatre_name: { type: String, required: true },
  location: { type: String, required: true },
  total_screens: { type: Number, required: true },
  sections: Array
}));

// Unified Show Schema: Stores both the names (for easy admin viewing) and IDs (for User Bookings)
const Show = mongoose.model('Show', new mongoose.Schema({
  movie_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie' },
  theatre_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre' },
  movie_name: { type: String, required: true },
  theatre_name: { type: String, required: true },
  show_date: { type: String, required: true }, 
  show_time: { type: String, required: true }, 
  screen_number: { type: Number, required: true },
  ticket_price: { type: Number, required: true }
}));

const Seat = mongoose.model('Seat', new mongoose.Schema({
  show_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true }, 
  theatre_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre', required: true },
  seat_number: { type: String, required: true },
  seat_type: { type: String, required: true }, 
  price: { type: Number, required: true },
  status: { type: String, enum: ['Available', 'Booked'], default: 'Available' }
}));

const Booking = mongoose.model('Booking', new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  show_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
  movie_name: { type: String, required: true }, 
  theatre_name: { type: String, required: true }, 
  seat_numbers: [String], 
  booking_date: { type: Date, default: Date.now },
  total_amount: { type: Number, required: true },
  booking_status: { type: String, default: "Pending" }
}));

const Payment = mongoose.model('Payment', new mongoose.Schema({
  booking_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  transaction_id: { type: String, unique: true, required: true }, 
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  movie_name: String,
  amount: { type: Number, required: true },
  payment_method: { type: String, required: true }, 
  payment_status: { type: String, default: "Success" },
  payment_date: { type: Date, default: Date.now },
  payer_location: String 
}));


// ==========================================
// 3. AUTHENTICATION ROUTES
// ==========================================
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, phone, location, password, role, adminSecret } = req.body;

    if (role === "admin") {
      const MASTER_KEY = "BOOKEZ@123";
      if (adminSecret !== MASTER_KEY) {
        return res.status(403).json({ message: "Unauthorized: Incorrect Admin Verification Key!" });
      }
    }

    const user = new User({ name, email, phone, location, password, role: role || "user" });
    await user.save();
    res.status(201).json({ message: "Signup Success!" });

  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: "Email already exists." });
    res.status(500).json({ message: "Internal Server Error." });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });

    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ message: "Invalid Email or Password" });
    }
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error" });
  }
});


// ==========================================
// 4. USER & DISPLAY ROUTES
// ==========================================
app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch movies" });
  }
});

app.get("/api/theatres", async (req, res) => {
  try {
    const theatres = await Theatre.find();
    res.json(theatres);
  } catch (err) { 
    res.status(500).json({ error: "Failed to fetch theatres" }); 
  }
});

app.get("/api/theatres/:city", async (req, res) => {
  try {
    const { movieId, date } = req.query;
    const cityName = req.params.city;

    console.log(`\n--- 🔍 NEW SEARCH INCOMING ---`);
    console.log(`1. Frontend asked for City: "${cityName}", MovieID: "${movieId}", Date: "${date}"`);

    // Added .trim() just in case there's an accidental space in the city name!
    const theatres = await Theatre.find({ 
      location: { $regex: new RegExp("^" + cityName.trim() + "$", "i") } 
    });

    console.log(`2. Found ${theatres.length} theatres in ${cityName}.`);

    if (theatres.length === 0) {
      console.log("⚠️ STOPPING: No theatres found for this city. Check Admin Panel city spelling!");
      return res.json([]);
    }

    const result = await Promise.all(theatres.map(async (t) => {
      let query = { theatre_id: t._id };

      if (movieId && mongoose.Types.ObjectId.isValid(movieId)) {
        query.movie_id = new mongoose.Types.ObjectId(movieId);
      }

      if (date) {
        query.show_date = date.split('T')[0]; 
      }

      console.log(`3. Searching shows at '${t.theatre_name}' with Query:`, query);
      const shows = await Show.find(query).sort({ show_time: 1 });
      console.log(`4. Result: Found ${shows.length} shows matching this exact query.`);

      const uniqueShows = [];
      const seenTimes = new Set();

      shows.forEach(s => {
        if (!seenTimes.has(s.show_time)) {
          seenTimes.add(s.show_time);
          uniqueShows.push({
            _id: s._id,
            show_time: s.show_time,
            ticket_price: s.ticket_price
          });
        }
      });

      return { id: t._id, name: t.theatre_name, shows: uniqueShows };
    }));

    const filteredResult = result.filter(t => t.shows.length > 0);
    res.json(filteredResult);

  } catch (err) {
    console.error("Route Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
app.get("/api/show-details/:show_id", async (req, res) => {
  try {
    const { show_id } = req.params;
    const show = await Show.findById(show_id).populate('movie_id').populate('theatre_id');

    if (!show) return res.status(404).json({ error: "Show not found" });

    const bookedSeats = await Seat.find({ show_id: show_id, status: 'Booked' });
    
    res.json({
      movie_name: show.movie_name || (show.movie_id ? show.movie_id.movie_name : "UNKNOWN"),
      show_time: show.show_time || "UNKNOWN TIME",
      theatre: show.theatre_id, 
      bookedSeatNumbers: bookedSeats.map(seat => seat.seat_number)
    });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// ==========================================
// 5. BOOKING & PAYMENT ROUTES
// ==========================================
app.get("/api/seats", async (req, res) => {
  try {
    const { show_id } = req.query;
    const seats = await Seat.find({ show_id });
    res.json(seats);
  } catch (err) {
    res.status(500).json({ error: "Failed to load seats" });
  }
});

app.post("/api/confirm-booking", async (req, res) => {
  try {
    const { userId, showId, selectedSeats, totalAmount, movieTitle, theatreName } = req.body;

    const newBooking = new Booking({
      user_id: userId, show_id: showId, movie_name: movieTitle, theatre_name: theatreName, 
      seat_numbers: selectedSeats, total_amount: totalAmount, booking_status: "Pending"
    });
    
    const savedBooking = await newBooking.save();
    res.status(201).json({ bookingId: savedBooking._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/record-payment", async (req, res) => {
  try {
    const { bookingId, userId, amount, method, movieTitle, location, seats } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
       return res.status(400).json({ error: "Invalid Booking ID format" });
    }

    const newPayment = new Payment({
      booking_id: bookingId, 
      user_id: mongoose.Types.ObjectId.isValid(userId) ? userId : null,
      transaction_id: "TNX-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      movie_name: movieTitle, 
      amount: amount, 
      payment_method: method, 
      payer_location: location
    });

    await newPayment.save();
    const updatedBooking = await Booking.findByIdAndUpdate(bookingId, { booking_status: "Confirmed" });

    if (updatedBooking && seats && seats.length > 0) {
      await Seat.updateMany(
        { show_id: updatedBooking.show_id, seat_number: { $in: seats } },
        { $set: { status: "Booked" } }
      );
    }
    res.status(201).json({ message: "Payment Record Saved & Seats Locked!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ==========================================
// 6. ADMIN DASHBOARD & MANAGEMENT ROUTES
// ==========================================

// --- STATS ---
// --- ADMIN STATS API ---
app.get("/api/admin/stats", async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const totalMovies = await Movie.countDocuments();
    const totalTheatres = await Theatre.countDocuments();
    
    // NEW: Count total shows
    const totalShows = await Show.countDocuments();

    // Calculate Revenue
    const revenueByMovie = await Booking.aggregate([
      { $match: { booking_status: { $in: ["Confirmed", "Success"] } } },
      { $group: { _id: "$movie_name", revenue: { $sum: { $toDouble: "$total_amount" } } } },
      { $project: { _id: 0, name: "$_id", revenue: 1 } }
    ]);
    const totalRevenue = revenueByMovie.reduce((acc, curr) => acc + curr.revenue, 0);

    // NEW: Calculate Shows Distribution (How many shows does each movie have?)
    const showsByMovie = await Show.aggregate([
      { $group: { _id: "$movie_name", count: { $sum: 1 } } }
    ]);

    res.json({
      bookingsCount: totalBookings,
      moviesCount: totalMovies,
      theatresCount: totalTheatres,
      showsCount: totalShows, // Send shows count
      totalRevenue: totalRevenue,
      revenueByMovie: revenueByMovie,
      showsByMovie: showsByMovie // Send the array for the new chart
    });
  } catch (err) {
    console.error("Stats Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- MOVIES ---
// Add a New Movie
app.post("/api/admin/movies", async (req, res) => {
  try {
    // <-- CHANGED image_url to poster_url here
    const { movie_name, poster_url, genre, rating, description, duration } = req.body; 

    if (!movie_name || !poster_url) {
      return res.status(400).json({ message: "Name and Poster URL required!" });
    }

    const newMovie = new Movie({ 
      movie_name, 
      poster_url, // <-- AND HERE
      genre, 
      rating, 
      description, 
      duration 
    });
    
    await newMovie.save();
    res.status(201).json({ message: "Movie added successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to save movie." });
  }
});

app.delete("/api/admin/movies/:id", async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    await Show.deleteMany({ movie_id: req.params.id });
    res.json({ message: "Movie deleted!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- THEATRES ---
app.post("/api/admin/theatres", async (req, res) => {
  try {
    const { theatre_name, location, total_screens } = req.body;
    if (!theatre_name || !location) return res.status(400).json({ message: "Name and location required." });

    const newTheatre = new Theatre({ theatre_name, location, total_screens: Number(total_screens), sections: [] });
    await newTheatre.save();
    res.status(201).json({ message: "Theatre registered successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Database save failed." });
  }
});

app.delete("/api/admin/theatres/:id", async (req, res) => {
  try {
    await Theatre.findByIdAndDelete(req.params.id);
    await Show.deleteMany({ theatre_id: req.params.id });
    res.json({ message: "Theatre deleted" });
  } catch (err) { 
    res.status(500).json({ error: "Failed to delete theatre" }); 
  }
});

// --- SHOWS (SCHEDULING) ---
// --- SHOWS (SCHEDULING) ---
app.get("/api/shows", async (req, res) => {
  try {
    // The .populate() command is the magic fix! 
    // It replaces the string ID with the actual movie/theatre object.
    const shows = await Show.find()
      .populate("movie_id")
      .populate("theatre_id")
      .sort({ show_date: 1, show_time: 1 });
      
    res.json(shows);
  } catch (err) { 
    res.status(500).json({ error: "Failed to fetch shows" }); 
  }
});

app.post("/api/admin/shows", async (req, res) => {
  try {
    const { movie_name, theatre_name, show_date, show_time, screen_number, price } = req.body;
    
    if (!movie_name || !theatre_name || !show_date || !show_time) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Lookup IDs to keep the references intact for the user side
    const movie = await Movie.findOne({ movie_name });
    const theatre = await Theatre.findOne({ theatre_name });

    const newShow = new Show({
      movie_id: movie ? movie._id : null,
      theatre_id: theatre ? theatre._id : null,
      movie_name,
      theatre_name,
      show_date,
      show_time,
      screen_number: Number(screen_number),
      ticket_price: Number(price)
    });

    await newShow.save();
    res.status(201).json({ message: "Show scheduled successfully!" });
  } catch (err) { 
    res.status(500).json({ error: "Failed to schedule show" }); 
  }
});

app.delete("/api/admin/shows/:id", async (req, res) => {
  try {
    await Show.findByIdAndDelete(req.params.id);
    res.json({ message: "Show removed" });
  } catch (err) { 
    res.status(500).json({ error: "Failed to delete show" }); 
  }
});
// ==========================================
// 7. ADMIN - USERS & BOOKINGS MANAGEMENT
// ==========================================

// --- GET ALL USERS ---
app.get("/api/admin/users", async (req, res) => {
  try {
    // .select('-password') ensures we NEVER send passwords to the frontend, even to admins!
    const users = await User.find().select('-password').sort({ _id: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// --- DELETE (BAN) USER ---
app.delete("/api/admin/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User banned/removed." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// --- GET ALL BOOKINGS ---
app.get("/api/admin/bookings", async (req, res) => {
  try {
    // Populate pulls the User's name and email based on their user_id
    const bookings = await Booking.find()
      .populate('user_id', 'name email')
      .sort({ booking_date: -1 }); // Newest first
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

// --- CANCEL/DELETE BOOKING ---
app.delete("/api/admin/bookings/:id", async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking cancelled." });
  } catch (err) {
    res.status(500).json({ error: "Failed to cancel booking" });
  }
});
// ==========================================
// SERVER START
// ==========================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 BookEZ Backend running on port ${PORT}`));