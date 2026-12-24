import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const Protected = () => {
  const { user } = useSelector((store) => store.auth);

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default Protected;