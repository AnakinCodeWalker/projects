import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { apiConnector } from '../services/apiconnector'
import { course as api, fetchCourseCategories, CATEGORY_DETAILS_API } from '../services/api'
import { addToCart } from '../slices/cartSlice'

const Catalog = () => {
  const user = useSelector((state) => state.profile.user)
  const dispatch = useDispatch()
  const [courses, setCourses] = useState([])
  const [msg, setMsg] = useState("Loading...")

  const [categories, setCategories] = useState([])
  const [filtered, setFiltered] = useState(null)

  useEffect(() => {
    apiConnector("GET", fetchCourseCategories.COURSE_CATEGORIES_API)
      .then((res) => setCategories(res.data?.data?.tag || []))
      .catch(() => {})
  }, [])

  async function choose(categoryId) {
    if (!categoryId) return setFiltered(null)
    try {
      const res = await apiConnector("POST", CATEGORY_DETAILS_API, { categoryId })
      setFiltered(res.data.data.selectedCourse.course || [])
    } catch (error) {
      setMsg(error.response?.data?.message || "Category load nahi hui")
    }
  }

  useEffect(() => {
    if (!user) return
    apiConnector("GET", api.ALL)
      .then((res) => {
        const list = (res.data?.data?.Courses || []).filter((c) => c.status === "Published")
        setCourses(list)
        setMsg(list.length ? "" : "No courses yet")
      })
      .catch((e) => setMsg(e.response?.data?.message || "Courses load nahi hue"))
  }, [user])

  if (!user) return <p className="m-10 text-center text-white">Courses dekhne ke liye <Link className="underline" to="/login">login</Link> karo</p>

  return (
    <div className="m-10 text-white">
      <select className="mb-4 bg-black" onChange={(e) => choose(e.target.value)}>
        <option value="">All categories</option>
        {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>
      <p>{msg}</p>
      <div className="grid gap-6 md:grid-cols-3">
        {(filtered || courses).map((c) => (
          <div key={c._id} className="rounded border border-gray-700 p-4">
            <img src={c.thumbnail} alt={c.courseName} className="h-40 w-full object-cover" />
            <Link to={`/courses/${c._id}`} className="font-bold underline">{c.courseName}</Link>
            <p className="text-gray-400">{c.courseDescription}</p>
            <p>Rs {c.price}</p>
            {user.role === "Student" && (
              <button type="button" className="rounded bg-yellow-300 px-4 py-2 text-black" onClick={() => dispatch(addToCart(c))}>Add to cart</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
export default Catalog
