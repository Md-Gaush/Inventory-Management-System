import React from 'react'
import { Outlet } from 'react-router-dom'

const SaleLayout = () => {
  return (
    <div className="p-4">
    <Outlet />
  </div>
  )
}

export default SaleLayout
