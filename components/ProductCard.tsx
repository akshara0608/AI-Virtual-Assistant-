
import React from 'react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transform hover:scale-105 transition-transform duration-300">
      <img src={product.image} alt={product.name} className="w-full h-40 object-cover" />
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
        <p className="text-gray-600 mt-1 text-sm">{product.description}</p>
        <div className="flex justify-between items-center mt-4">
          <p className="text-indigo-600 font-bold text-xl">₹{product.price.toLocaleString()}</p>
          <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-1 rounded-full">{product.category}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
