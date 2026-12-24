import { CATEGORY_API } from "@/lib/constant";
import { setCategories } from "@/redux/categorySlice";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";



const useFetchCategory = () =>{
    const [loading,setLoading] = useState(false)
    const dispatch = useDispatch()
    const { isAuthReady } = useSelector((state) => state.auth);
    const fetchCategory = async()=>{
         setLoading(true)
          try {
            const res = await axios.get(`${CATEGORY_API}/all_category`,{withCredentials:true})
            dispatch(setCategories(res?.data?.data))
          } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Data Fetching error");
          } finally {
            setLoading(false);
          }
    };

    useEffect(() => {
      if (!isAuthReady) return; // ⛔ wait for auth
      fetchCategory();
    }, [isAuthReady]);

    return {loading,fetchCategory }
}

export default useFetchCategory