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

const seedDatabase = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log("🔌 Connected. Starting the ULTIMATE Presentation Seed...");

    // 1. Clear old data
    await Theatre.deleteMany({});
    await Show.deleteMany({});
    await Seat.deleteMany({});
    console.log("🧹 Cleared old data.");

    const movies = await Movie.find();
    if (movies.length === 0) return console.log("❌ No movies found! Add movies via Admin first.");

    // 2. Generate our 6 Dates for the Presentation
    const upcomingDates = [];
    for (let i = 0; i < 6; i++) { // CHANGED TO 6 DAYS
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + i);
      const formattedStringDate = targetDate.toISOString().split('T')[0]; 
      upcomingDates.push(formattedStringDate);
    }

    const cityData = {
      "Chh Sambhajinagar": ["PVR: Prozone Mall", "INOX: Reliance Mall", "Mukta A2 Cinemas"],
      "Pune": ["Cinepolis: Seasons Mall", "PVR: Phoenix Marketcity"],
      "Mumbai": ["INOX: R-City Ghatkopar", "PVR: Icon Andheri", "Cinepolis: Andheri West"],
      "Bangalore": ["PVR: Koramangala", "INOX: Mantri Square"],
      "Delhi": ["PVR: Select Citywalk", "Cinepolis: DLF Avenue"]
    };

    const defaultSections = [
      { id: "s1", label: "Silver", price: 150, rows: 4, cols: 8, prefix: "SIL" },
      { id: "s2", label: "Gold", price: 250, rows: 4, cols: 10, prefix: "GLD" },
      { id: "s3", label: "Recliner", price: 400, rows: 2, cols: 6, prefix: "REC" }
    ];

    const standardTimings = ["09:00 AM", "12:15 PM", "04:30 PM", "08:45 PM"];

    let totalShowsCreated = 0;
    let totalSeatsCreated = 0;

    // 3. The Massive Data Loop
    for (const city of Object.keys(cityData)) {
      console.log(`\n🏢 Building ${city}...`);
      
      for (const theatreName of cityData[city]) {
        const theatre = await Theatre.create({
          theatre_name: theatreName,
          location: city,
          total_screens: movies.length, // Dynamic screens based on movie count
          sections: defaultSections
        });

        // CHANGED: We removed the slice! It will now loop through ALL movies.
        for (let i = 0; i < movies.length; i++) {
          const movie = movies[i];
          
          for (const dateString of upcomingDates) {
            for (const time of standardTimings) {
              
              // Create Show
              const show = await Show.create({
                movie_id: movie._id,
                theatre_id: theatre._id,
                movie_name: movie.movie_name,
                theatre_name: theatre.theatre_name,
                screen_number: i + 1,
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
                      status: Math.random() < 0.15 ? "Booked" : "Available" // Randomly books 15% of seats to look realistic!
                    });
                  }
                }
              }
              await Seat.insertMany(seatsToCreate);
              totalSeatsCreated += seatsToCreate.length;
            }
          }
        }
      }
    }

    console.log("\n=======================================================");
    console.log(`✅ ULTIMATE PRESENTATION SEED COMPLETE!`);
    console.log(`📅 Dates Created: Today + Next 5 Days`);
    console.log(`🎟️ Total Shows: ${totalShowsCreated}`);
    console.log(`💺 Total Seats: ${totalSeatsCreated.toLocaleString()}`);
    console.log("=======================================================");
    process.exit();

  } catch (err) {
    console.error("🔥 Seed Error:", err);
    process.exit(1);
  }
};

seedDatabase();