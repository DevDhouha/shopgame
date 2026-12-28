const router = require("express").Router();
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Game   = require("../models/Game");
const { protect } = require("../middleware/auth");
// GET reviews for a game
router.get("/:gameId", async (req, res) => {
  try {
    const reviews = await Review.find({ game: req.params.gameId })
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// GET all reviews
router.get("/", protect, async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .populate("game", "title platform");
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// POST add a review
router.post("/", async (req, res) => {
  try {
    // Only accept the fields we expect (blocks unexpected fields / operators)
    const { game, author, comment, rating } = req.body;

    // The game must exist, otherwise we'd store an orphan review
    if (typeof game !== "string" || !mongoose.isValidObjectId(game) || !(await Game.exists({ _id: game }))) {
      return res.status(404).json({ message: "Game not found" });
    }

    const review = await Review.create({ game, author, comment, rating });

    // Update game average rating
    const reviews = await Review.find({ game });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Game.findByIdAndUpdate(game, { rating: avg.toFixed(1) });

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// DELETE review 
router.delete("/:id", protect, async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;