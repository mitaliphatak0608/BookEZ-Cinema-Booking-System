const mongoose = require('mongoose');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bookez";

// --- Schemas ---
const Movie = mongoose.model('Movie', new mongoose.Schema({ movie_name: String }));
const Theatre = mongoose.model('Theatre', new mongoose.Schema({
  theatre_name: String, location: String, total_screens: Number, sections: Array
}));
const Show = mongoose.model('Show', new mongoose.Schema({
  movie_id: mongoose.Schema.Types.ObjectId, 
  theatre_id: mongoose.Schema.Types.ObjectId,
  movie_name: String,   
  theatre_name: String, 
  screen_number: Number, 
  show_date: String,    
  show_time: String, 
  ticket_price: Number
}));
const Seat = mongoose.model('Seat', new mongoose.Schema({
  show_id: mongoose.Schema.Types.ObjectId, theatre_id: mongoose.Schema.Types.ObjectId,
  seat_number: String, seat_type: String, price: Number, status: String
}));

const addSingleMovieShows = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log("🔌 Connected to DB. Searching for Deool Band 2...");

    // 1. Find the specific movie
    const targetMovie = await Movie.findOne({ movie_name: "Deool Band 2" });
    
    if (!targetMovie) {
      console.log("❌ Error: Could not find 'Deool Band 2' in the database!");
      console.log("Make sure you spelled it exactly like that when you inserted it.");
      process.exit();
    }

    // 2. Get all existing theatres
    const theatres = await Theatre.find();
    console.log(`🏢 Found ${theatres.length} theatres. Generating shows...`);

    // 3. Setup our 6 Dates
    const upcomingDates = [];
    for (let i = 0; i < 6; i++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + i);
      upcomingDates.push(targetDate.toISOString().split('T')[0]);
    }

    const standardTimings = ["09:00 AM", "12:15 PM", "04:30 PM", "08:45 PM"];
    const defaultSections = [
      { id: "s1", label: "Silver", price: 150, rows: 4, cols: 8, prefix: "SIL" },
      { id: "s2", label: "Gold", price: 250, rows: 4, cols: 10, prefix: "GLD" },
      { id: "s3", label: "Recliner", price: 400, rows: 2, cols: 6, prefix: "REC" }
    ];

    let totalShowsCreated = 0;
    let totalSeatsCreated = 0;

    // 4. The Targeted Loop (NO DELETING DATA!)
    for (const theatre of theatres) {
      for (const dateString of upcomingDates) {
        for (const time of standardTimings) {
          
          // Create Show specifically for Deool Band 2
          const show = await Show.create({
            movie_id: targetMovie._id,
            theatre_id: theatre._id,
            movie_name: targetMovie.movie_name,
            theatre_name: theatre.theatre_name,
            screen_number: 1, // Assigning to Screen 1
            show_date: dateString, 
            show_time: time,
            ticket_price: 250
          });
          totalShowsCreated++;

          // Create Seats
          const seatsToCreate = [];
          for (const section of defaultSections) {
            for (let r = 0; r < section.rows; r++) {
              const rowLetter = String.fromCharCode(65 + r);
              for (let c = 1; c <= section.cols; c++) {
                seatsToCreate.push({
                  show_id: show._id,
                  theatre_id: theatre._id,
                  seat_number: `${section.prefix}-${rowLetter}-${c}`,
                  seat_type: section.label,
                  price: section.price,
                  status: Math.random() < 0.15 ? "Booked" : "Available" 
                });
              }
            }
          }
          await Seat.insertMany(seatsToCreate);
          totalSeatsCreated += seatsToCreate.length;
        }
      }
    }

    console.log("\n=======================================================");
    console.log(`✅ DEOOL BAND 2 SHOWS SUCCESSFULLY ADDED!`);
    console.log(`🎟️ New Shows Scheduled: ${totalShowsCreated}`);
    console.log(`💺 New Seats Generated: ${totalSeatsCreated.toLocaleString()}`);
    console.log("=======================================================");
    process.exit();

  } catch (err) {
    console.error("🔥 Error adding shows:", err);
    process.exit(1);
  }
};

addSingleMovieShows();