import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { apiConnector } from '../../../../services/apiconnector'
import { courseUrl } from '../../../../services/api'
import { resetCourseState, setStep } from '../../../../slices/courseSlice'

const CoursePublishForm = () => {
  const { course } = useSelector((state) => state.course)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [publish, setPublish] = useState(course.status === "Published")

  async function finish() {
    try {
      await apiConnector("PATCH", courseUrl(course._id), { status: publish ? "Published" : "Draft" })
      dispatch(resetCourseState())
      navigate("/dashboard/my-courses")
    } catch (error) {
      toast.error(error.response?.data?.message || "Save nahi hua")
    }
  }

  return (
    <div className="space-y-4">
      <p>{course.courseName}</p>
      <label className="block">
        <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> Make this course public
      </label>
      <button type="button" onClick={() => dispatch(setStep(2))}>Back</button>{" "}
      <button type="button" className="rounded bg-yellow-300 px-4 py-2 font-bold text-black" onClick={finish}>Save</button>
    </div>
  )
}
export default CoursePublishForm
