import mongoose from 'mongoose';

// Un documento por contador. Para los tickets: { _id: "ticket", seq: 12 }
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

export default Counter;