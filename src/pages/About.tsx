import React from 'react'

const About: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-center">About Page</h1>
      <div className="mt-8 text-center">
        <p className="text-gray-600">This project is built with React 18, TypeScript, Zustand, Monaco Editor, Pyodide, and Tailwind CSS.</p>
      </div>
    </div>
  )
}

export default About