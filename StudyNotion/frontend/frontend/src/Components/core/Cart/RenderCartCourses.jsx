import { useDispatch, useSelector } from 'react-redux'
import ReactStars from 'react-stars'
import { removeFromCart } from '../../../slices/cartSlice'
import GetAvgRating from '../../../utils/avgRating'

const RenderCartCourses = () => {
  const { cart } = useSelector((state) => state.cart)
  const dispatch = useDispatch()

  return (
    <div className="flex flex-col gap-6 text-base">
      {cart.map((course) => (
        <div key={course._id} className="flex gap-4 border-b border-gray-700 pb-4">
          <img src={course.thumbnail} alt={course.courseName} className="h-28 w-44 rounded object-cover" />
          <div className="flex-1">
            <p>{course.courseName}</p>
            <p className="text-gray-400">{course.category?.name}</p>
            <ReactStars count={5} size={20} edit={false} color2="#ffd700"
              value={GetAvgRating(course.ratingAndReviews || [])} />
          </div>
          <div className="text-right">
            <p>Rs {course.price}</p>
            <button type="button" className="text-red-400" onClick={() => dispatch(removeFromCart(course._id))}>Remove</button>
          </div>
        </div>
      ))}
    </div>
  )
}
export default RenderCartCourses
