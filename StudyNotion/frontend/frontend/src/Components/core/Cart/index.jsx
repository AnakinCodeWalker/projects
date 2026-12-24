// import auth from "../../../slices/authSlice"
import RenderCartComponent from "./RenderCartCourses"
import RenderTotalAmount from "./RenderTotalAmount"

import { useSelector } from "react-redux"
export default function Cart() {


    const { totalItems } = useSelector((state) => state.cart)
    return <>

        <div>
            <h1>
                your cart
            </h1>

            <p>
                {totalItems} Courses in cart
            </p>

            {
                (totalItems > 0)
                    ? (<div>


                        <RenderCartComponent />
                        <RenderTotalAmount />

                    </div>)
                    : (<p>
                        your cart is empty
                    </p>)
            }
        </div>
    </>
}