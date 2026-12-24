import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { apiConnector } from '../services/apiconnector'
import { course as api } from '../services/api'

const InstructorDashboard = () => {
  const user = useSelector((state) => state.profile.user)
  const [courses, setCourses] = useState(null)

  useEffect(() => {
    apiConnector("GET", api.ALL)
      .then((res) => setCourses(res.data.data.Courses.filter((c) => c.instructor?.some((i) => i._id === user._id))))
      .catch(() => setCourses([]))
  }, [user._id])

  if (!courses) return <p className="text-white">Loading...</p>
  const stats = [
    ["Courses", courses.length],
    ["Published", courses.filter((c) => c.status === "Published").length],
    ["Students", courses.reduce((n, c) => n + c.studentsCount, 0)],
    ["Estimated income (Rs)", courses.reduce((n, c) => n + c.studentsCount * c.price, 0)],
  ]
  return (
    <div className="grid gap-4 text-white md:grid-cols-4">
      {stats.map(([label, value]) => (
        <div key={label} className="rounded border border-gray-700 p-4">
          <p className="text-gray-400">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  )
}
export default InstructorDashboard
