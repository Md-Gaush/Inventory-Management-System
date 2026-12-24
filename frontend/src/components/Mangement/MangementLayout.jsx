import React from 'react'
import { Outlet } from 'react-router-dom'

const MangementLayout = () => {
  return (
    <div className="p-4">
      <Outlet />
    </div>
  )
}

export default MangementLayout