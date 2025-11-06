import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    description: { type: String }
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);


