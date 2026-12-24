import { RiSidebarUnfoldLine } from "react-icons/ri";
import { Button } from "./components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import Sidebar from "./Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { USER_API } from "./lib/constant";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "./redux/isAuthSlice";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {user} = useSelector((store)=>store.auth)

 const handleLogout = async() =>{
    try {
      const res = await axios.get(`${USER_API}/logout`, {
        withCredentials: true,
      })
       toast.success(res?.data?.message)
       dispatch(logout())
       navigate("/login");
       navigate('/')
    } catch (error) {
      toast.error(error.response?.data?.message)
    }
 }

  return (
 <>
  <div className='flex items-center justify-between  mx-5 h-full lg:justify-end'>
  
      <Sheet className='' >
  <SheetTrigger className='bg-blue-300 p-2 rounded-xl lg:hidden'> <RiSidebarUnfoldLine className='text-3xl cursor-pointer' /></SheetTrigger>
  <SheetContent side="left" className="w-[280px] sm:w-[400px]">
    <SheetHeader>
      <Sidebar/>
    </SheetHeader>
  </SheetContent>
     </Sheet>
  
    <div className="mr-5">
         <Popover>
            <PopoverTrigger asChild className='cursor-pointer flex items-center justify-center gap-3'>
            <Avatar className='h-10 w-10 text-2xl'>
             <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              <div className="flex flex-col space-y-0">
               
                <p className="text-gray-600">{user?.name}</p>
              </div>
            </PopoverTrigger>
             <PopoverContent className='bg-gray-200 items-center w-fit p-5'>
            <PopoverHeader>
            <PopoverTitle>
              {/* <Button className='p-5 cursor-pointer'>Edit Profile</Button> */}
            </PopoverTitle>
            <PopoverDescription>
              <Button className='p-5 cursor-pointer'
              onClick={handleLogout}
              >LogOut</Button>
            </PopoverDescription>
            </PopoverHeader>
            </PopoverContent>
         </Popover>
    </div>
  </div>
 </>
  )
}

export default Navbar
