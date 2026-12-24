import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressBar from "@ramonak/react-progress-bar"
import { apiConnector } from '../../../services/apiconnector'
import { Profile } from '../../../services/api'

const EnrolledCourses = () => {
  const [courses, setCourses] = useState(null)
  const [msg, setMsg] = useState("Loading...")

  useEffect(() => {
    apiConnector("GET", Profile.ENROLLED_COURSE_API)
      .then((res) => setCourses(res.data.data || []))
      .catch((e) => setMsg(e.response?.data?.message || "Courses load nahi hue"))
  }, [])

  if (!courses) return <p className="text-base">{msg}</p>

  return (
    <div className="text-base text-white">
      <p className="text-xl font-bold">Enrolled Courses</p>
      {courses.length === 0 && <p>you have not enrolled in any course</p>}
      {courses.map((course) => (
        <div key={course._id} className="flex gap-4 border-b border-gray-700 py-4">
          <img src={course.thumbnail} alt="" className="h-20 w-32 object-cover" />
          <div className="flex-1">
            <Link to={`/learn/${course._id}`} className="font-bold underline">{course.courseName}</Link>
            <p>{course.courseDescription}</p>
            <p>Progress : {course.progressPercentage || 0}%</p>
            <ProgressBar completed={course.progressPercentage || 0} isLabelVisible={false} height="8px" />
          </div>
        </div>
      ))}
    </div>
  )
}
export default EnrolledCourses
