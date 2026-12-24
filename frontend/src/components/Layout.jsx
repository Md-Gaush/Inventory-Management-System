import React, { useEffect } from 'react'
import Navbar from '../Navbar'
import Sidebar from '../Sidebar'
import { Outlet } from 'react-router-dom'
import useFetchCategory from '@/hook/useFetchCategory'
import useFetchProducts from '@/hook/useFetchProducts'
import useFetchVariant from '@/hook/useFetchVariant'

const Layout = () => {

    useFetchCategory();
    useFetchProducts()
    useFetchVariant();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] h-screen overflow-hidden">

      {/* Sidebar (ONLY lg and above) */}
      <div className="border hidden lg:block h-screen bg-green-50/2">
        <Sidebar />
      </div>

      {/* Right Content */}
      <div className="grid grid-rows-[64px_1fr] h-screen">

        {/* Navbar */}
        <div className="border">
          <Navbar />
        </div>

        {/* Main */}
        <div className="border p-5 overflow-y-auto relative bg-gray-100 ">
         <Outlet/>
        </div>

      </div>
    </div>
  )
}

export default Layout