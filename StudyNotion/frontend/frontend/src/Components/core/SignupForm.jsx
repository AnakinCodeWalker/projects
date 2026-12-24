import { useState } from 'react'
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { signupInput } from "anakincodewalker"

import { apiConnector } from "../../services/apiconnector.js";
import { user, SEND_OTP_API } from "../../services/api.js"
import { Loader2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setLoading } from '../../slices/profileSlice.js';

// jis button pr click kre woh value ho jaye 
//  studnet to role mai student 
// instructor to instructor

// zod used  input fetch kai liye 
//  backend se error jo aa rha hai usko
const inputStyle = "bg-gray-200 appearance-none border-2 border-gray-200 rounded w-full py-2 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
const labelInputStyle = "block text-gray-700 text-sm font-bold mb-2"
const SignupForm = () => {

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "Student"
    })

    const navigate = useNavigate();
    const [otpSent, setOtpSent] = useState(false)
    const [otp, setOtp] = useState("")
    function changeHandler(e) {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }))
    }

    const { loading } = useSelector((state) => state.profile)
    const dispatch = useDispatch()
    async function submitHandler(event) {
        event.preventDefault()

        const result = signupInput.safeParse(formData);

        if (!result.success) {  //zod validation

            /*
            zod error return krta hai uska syntax hi hota hai [
         {} ,{} ,{}
        ]
         // hmesha first error dikhao ,
        */




            const firstError = result.error.issues[0];
            toast.error(firstError.message);  //toast error
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }


        try {

            dispatch(setLoading(true))
            if (!otpSent) {
                await apiConnector("POST", SEND_OTP_API, { email: formData.email });
                dispatch(setLoading(false))
                setOtpSent(true)
                toast.success("OTP has been sent to your email address.")
                return;
            }
            await apiConnector("POST", user.SIGNUP_API, { ...formData, otp });
            dispatch(setLoading(false))
            // dispatch(setUserDetail(response.data.data.user))

            // putting things in loalstorage kyuki , it will persist
            // setIsLoggedIn(true);
            toast.success("Signup successful");
            navigate("/login");
            // console.log("response user" ,response.data.user);

        } catch (error) {
            dispatch(setLoading(false))

            console.log(error.message);
            console.log(error)

            // error.response.data.message comming from the backend
            // jb v fetch mai status code bhejta hai (400, 401, 500 etc.)
            //  to ek error object bnta hai jo erorr , tum bhejte ho backend se 
            // so isme ata hai
            const message = error?.response?.data?.message  // tumne jo backend se errror bheja hai sbse common yhi hota hai 
                || "signup failed";

            return toast.error(message);
        }
    }
    return (
        <div className='justify-center items-center gap-5 flex flex-col text-white'>
            {
                loading ? (<div className=" overflow-y-hidden overflow-x-hidden  bg-black  h-screen w-full flex items-center justify-center">
                    <Loader2 className="animate-spin  w-[40%] h-[40%]  " />
                </div>
                ) :
                    (<>

                        <div className="flex flex-row ml-5 gap-5">
                            <button
                                type="button"
                                name="role"
                                value="Student"
                                onClick={changeHandler}
                                className='w-fit text-center px-6 py-3 rounded-md font-bold text-[13px]
      bg-yellow-300 text-black 
      hover:scale-95 transition-all duration-200'
                            >
                                Student
                            </button>

                            <button
                                type="button"
                                name="role"
                                value="Instructor"
                                onClick={changeHandler}
                                className='w-fit text-center px-6 py-3 rounded-md font-bold text-[13px]
      bg-blue-500 text-black 
      hover:scale-95 transition-all duration-200'
                            >
                                Instructor
                            </button>
                        </div>

                        <form className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4" onSubmit={submitHandler}>

                            <div className='gap-3 flex flex-col'>

                                <label className={labelInputStyle}>
                                    <p>First Name </p>
                                    <input className={inputStyle}
                                        type="text"
                                        name='firstName'

                                        value={formData.firstName}
                                        onChange={changeHandler}
                                        placeholder='Enter your first Name'
                                    />
                                </label>

                                <label className={labelInputStyle}>
                                    <p>Last Name </p>
                                    <input className={inputStyle}
                                        type="text"
                                        name='lastName'

                                        value={formData.lastName}
                                        onChange={changeHandler}
                                        placeholder='Enter your last Name'
                                    />
                                </label>



                                {/* email */}
                                <label className={labelInputStyle}>
                                    <p>Email</p>
                                    <input className={inputStyle}
                                        type="email"
                                        name='email' // if i  made this required , browser will thow its own error ..

                                        value={formData.email}
                                        onChange={changeHandler}
                                        placeholder='Enter your email'
                                    />
                                </label>

                                {/* password */}
                                <label className={labelInputStyle}>
                                    <p>Password </p>
                                    <input className={inputStyle}
                                        type="password"
                                        name='password'

                                        value={formData.password}
                                        onChange={changeHandler}
                                        placeholder='Enter your password'
                                    />
                                </label>

                                {/* confirm password */}
                                <label className={labelInputStyle}>
                                    <p>Confirm Password </p>
                                    <input className={inputStyle}
                                        type="password"
                                        name='confirmPassword'

                                        value={formData.confirmPassword}
                                        onChange={changeHandler}
                                        placeholder='Confirm your password'
                                    />
                                </label>
                                {otpSent && (
                                    <label className={labelInputStyle}>
                                        <p>OTP</p>
                                        <input className={inputStyle} name="otp" required maxLength={6}
                                            value={otp} onChange={(e) => setOtp(e.target.value)} />
                                        <button type="button" className="underline" onClick={() => setOtpSent(false)}>Resend OTP</button>
                                    </label>
                                )}
                                <p className='text-slate-400  -mt-5 text-sm'>Already have a account?<Link className='text-slate-400 ml-2 underline' to={"/login"}>login</Link></p>
                            </div>

                            <div className='mt-5  w-fit text-center px-6 py-3 rounded-md font-bold text-[13px]
       bg-blue-500 text-black
      hover:scale-95 transition-all duration-200'>
                                <button type="submit">
                                    {otpSent ? "Create Account" : "Send OTP"}
                                </button>
                            </div>

                        </form>

                    </>)}
        </div>
    )
}

export default SignupForm