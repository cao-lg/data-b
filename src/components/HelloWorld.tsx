import React from 'react'

interface HelloWorldProps {
  name: string
}

const HelloWorld: React.FC<HelloWorldProps> = ({ name }) => {
  return (
    <div className="text-2xl font-bold text-center">
      Hello, {name}!
    </div>
  )
}

export default HelloWorld