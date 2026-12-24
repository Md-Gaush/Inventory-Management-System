import { VARIANT_API } from "@/lib/constant";
import { setVariant } from "@/redux/variantSlice";
import axios from "axios";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const useFetchVariant = () => {
  const dispatch = useDispatch();
  const { isAuthReady } = useSelector((state) => state.auth);
  const fetchVariant = async () => {
    try {
      const res = await axios.get(`${VARIANT_API}/all-variant`,{withCredentials:true});
      dispatch(setVariant(res?.data?.data));
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
  useEffect(() => {
    if (!isAuthReady) return; // ⛔ wait for auth
    fetchVariant();
  }, [isAuthReady]);
  return { fetchVariant };
};

export default useFetchVariant;
