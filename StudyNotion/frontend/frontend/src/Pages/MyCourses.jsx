import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { apiConnector } from '../services/apiconnector'
import { course as api, courseUrl } from '../services/api'

const MyCourses = () => {
  const user = useSelector((state) => state.profile.user)
  const [courses, setCourses] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  useEffect(() => {
    apiConnector("GET", api.ALL)
      .then((res) => setCourses((res.data.data.Courses || []).filter((c) => c.instructor?.some((i) => i._id === user._id))))
      .catch(() => setCourses([]))
  }, [user._id])

  async function remove(id) {
    if (confirmId !== id) return setConfirmId(id)
    try {
      await apiConnector("DELETE", courseUrl(id))
      setCourses((all) => all.filter((c) => c._id !== id))
      toast.success("Course deleted")
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete nahi hua")
    }
  }

  if (!courses) return <p className="text-white">Loading...</p>
  return (
    <div className="text-white">
      <p className="text-xl font-bold">My Courses ({courses.length})</p>
      {courses.map((c) => (
        <div key={c._id} className="flex flex-wrap gap-4 border-b border-gray-700 py-3">
          <span className="flex-1">{c.courseName} | Rs {c.price} | {c.status} | {c.studentsCount} students</span>
          <Link to={`/learn/${c._id}`}>View</Link>
          <Link to={`/dashboard/edit-course/${c._id}`}>Edit</Link>
          <button type="button" className="text-red-400" onClick={() => remove(c._id)}>
            {confirmId === c._id ? "Confirm delete" : "Delete"}
          </button>
        </div>
      ))}
    </div>
  )
}
export default MyCourses
