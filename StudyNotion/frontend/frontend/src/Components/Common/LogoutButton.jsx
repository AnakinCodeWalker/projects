
import { apiConnector } from '../../services/apiconnector.js'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { user } from '../../services/api.js'
import { useDispatch } from 'react-redux'
// import { setToken } from '../../slices/authslice'
import { setUser } from '../../slices/profileSlice'
import { resetCart } from '../../slices/cartSlice'
const LogoutButton = () => {
const dispatch = useDispatch()

  const navigate = useNavigate();

 
  async function onClickHandler() {
    try {
      await apiConnector("POST", user.LOGOUT_API)
    } catch (error) {
      console.log(error)  // server fail ho tab bhi local logout ho
    }
    dispatch(setUser(null))
    dispatch(resetCart())
    localStorage.removeItem("user")
    toast.success("logged out successfully")
    navigate("/")
  }
  return (

    <div className=' flex flex-col  w-full overflow-y-hidden items-center  text-3xl font-bold text-white '>
      <div className=' flex  flex-col w-full '>
        <button type="button"
          onClick={onClickHandler}
          className='w-fit text-center px-6 py-3 rounded-md font-bold text-[13px]
      bg-red-600 text-white
      hover:scale-95 transition-all duration-200'> Logout</button>
      </div>
    </div>
  )
} 

export default  LogoutButton 