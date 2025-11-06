import React from 'react';

export default function Input(props) {
  return (
    <input
      className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
      {...props}
    />
  );
}
