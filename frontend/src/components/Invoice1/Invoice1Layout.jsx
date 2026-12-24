import React from 'react'
import { Outlet } from 'react-router-dom'

const Invoice1Layout = () => {
  return (
    <div className='p-4'>
      <Outlet/>
    </div>
  )
}

export default Invoice1Layout
