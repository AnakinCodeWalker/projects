import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { apiConnector } from '../services/apiconnector'
import { COURSE_DETAILS_API, RATING_ALL_API, RATING_CREATE_API, Profile } from '../services/api'
import { addToCart, removeFromCart } from '../slices/cartSlice'
import GetAvgRating from '../utils/avgRating'
import { buyCourses } from '../services/operations/paymentApi'

const CourseDetails = () => {
  const { courseId } = useParams()
  const user = useSelector((state) => state.profile.user)
  const dispatch = useDispatch()
  const [course, setCourse] = useState(null)
  const [msg, setMsg] = useState("Loading...")
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState({ rating: 5, review: "" })
  const [enrolled, setEnrolled] = useState(false)
  const navigate = useNavigate()

  const loadReviews = () => apiConnector("POST", RATING_ALL_API)
    .then((res) => setReviews((res.data?.data?.allRatings || []).filter((r) => r.course?._id === courseId)))
    .catch(() => {})

  useEffect(() => {
    if (!user) return
    apiConnector("POST", COURSE_DETAILS_API, { courseId })
      .then((res) => setCourse(res.data.data["Course Details"]))
      .catch((e) => setMsg(e.response?.data?.message || "Course load nahi hua"))
    apiConnector("GET", Profile.ENROLLED_COURSE_API)
      .then((res) => setEnrolled(res.data.data.some((c) => c._id === courseId)))
      .catch(() => {})
    loadReviews()
  }, [courseId, user])  // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e) {
    e.preventDefault()
    try {
      await apiConnector("POST", RATING_CREATE_API, { ...form, rating: Number(form.rating), courseId })
      toast.success("Review added")
      setForm({ rating: 5, review: "" })
      loadReviews()
    } catch (error) {
      toast.error(error.response?.data?.message || "Review add nahi hua")
    }
  }

  if (!user) return <Navigate to="/login" replace />
  if (!course) return <p className="m-10 text-white">{msg}</p>

  return (
    <div className="m-10 space-y-6 text-white">
      <img src={course.thumbnail} alt={course.courseName} className="h-60 object-cover" />
      <h1 className="text-3xl font-bold">{course.courseName}</h1>
      <p>{course.courseDescription}</p>
      <p className="text-gray-400">{course.whatYouWillLearn}</p>
      <p>Rs {course.price} | Rating {GetAvgRating(reviews)} ({reviews.length})</p>
      {user.role === "Student" && (enrolled
        ? <Link to={`/learn/${courseId}`} className="underline">Go to course</Link>
        : <div className="flex gap-3">
          <button type="button" className="rounded bg-yellow-300 px-4 py-2 font-bold text-black" onClick={() => dispatch(addToCart(course))}>Add to cart</button>
          <button type="button" className="rounded bg-blue-500 px-4 py-2 font-bold text-black" onClick={() => buyCourses([courseId], user, () => { dispatch(removeFromCart(courseId)); navigate(`/learn/${courseId}`) })}>Buy now</button>
        </div>)}
      <ul className="list-disc pl-5">{course.instructions?.map((item, i) => <li key={i}>{item}</li>)}</ul>
      {course.courseContent?.map((s) => (
        <details key={s._id} className="rounded border border-gray-700 p-3">
          <summary>{s.sectionName}</summary>
          {s.subSection?.map((l) => <p key={l._id}>{l.title} ({l.timeDuration})</p>)}
        </details>
      ))}
      <h2 className="text-xl font-bold">Reviews</h2>
      {reviews.map((r) => <p key={r._id}>{r.user?.firstName}: {r.rating}/5 - {r.review}</p>)}
      {enrolled && (
        <form onSubmit={submit} className="flex max-w-md flex-col gap-2">
          <input type="number" min="1" max="5" required value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
          <textarea required placeholder="Review" value={form.review} onChange={(e) => setForm({ ...form, review: e.target.value })} />
          <button type="submit" className="rounded bg-blue-500 p-2 text-black">Submit review</button>
        </form>
      )}
    </div>
  )
}
export default CourseDetails
