"use client";
import React, { useState, useEffect } from 'react';

const Loader = () => {

const [loading, setLoading] = useState(true);
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    },2000);
  }, []);

  return (

    <div className="items-center justify-center">
    {loading && (
<div className="fixed flex inset-0  items-center justify-center bg-indigo-200 bg-opacity-20 z-50">
<div className="loader"></div>
            <h1 className="text-xl font-bold text-white">
              Please wait while Loading...
            </h1>
            </div>
       
      )}
    </div>

  );
};

export default Loader;





































