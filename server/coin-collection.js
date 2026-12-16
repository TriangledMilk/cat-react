import mongoose from 'mongoose';

// LLM added code - metal price
const metalPriceSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, enum: ['AU', 'AG'] },
    currency: { type: String, required: true, enum: ['CAD'] },
    ask: { type: Number, required: true },
    bid: { type: Number, required: true },
    mid: { type: Number, required: true },
    timestamp: { type: Number, required: true, validate: Number.isInteger },
  },
  { _id: false },
)
// LLM added code - metal price

const coinEntrySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  circulation_or_bullion: { type: String, required: true, enum: ['circulation', 'bullion'] },
  gold_or_silver: { type: String, required: true, enum: ['gold', 'silver'] },
  purity: { type: Number, required: true, min: 0, max: 1 },
  count: { type: Number, required: true, min: 0, validate: Number.isInteger },
  weight_g: { type: Number, required: true, min: 0 },
  weight_toz: { type: Number, required: true, min: 0 },
  AMW_toz: { type: Number, required: true, min: 0 },
  number: { type: Number, required: true, min: 0, validate: Number.isInteger },
  production_run: { type: String, required: true, trim: true, maxlength: 120 },
  // Added from LLM - date picker
  purchase_date: {
    type: Number,
    validate: (value) => value == null || Number.isInteger(value),
  },
  // Added from LLM - date picker
  // LLM added code - metal price
  metal_price_at_purchase: { type: metalPriceSchema, default: null },
  // LLM added code - metal price
  description: { type: String, required: true, trim: true, maxlength: 2000 }
}, { collection: 'coincat_p3', autoIndex: false });

export const CoinEntry = mongoose.models.CoinEntry || mongoose.model('CoinEntry', coinEntrySchema);
