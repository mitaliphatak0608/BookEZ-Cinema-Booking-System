const Movie = mongoose.model('Movie', new mongoose.Schema({
  movie_name: { type: String, required: true },
  genre: { type: String },
  duration: { type: String },
  language: { type: String },
  description: { type: String },
  poster_url: { type: String } // Added this for your images
}));