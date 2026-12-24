import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import RenderSteps from "./RenderSteps";
import { apiConnector } from "../../../../services/apiconnector";
import { courseContentUrl } from "../../../../services/api";
import { resetCourseState, setCourse, setEditCourse } from "../../../../slices/courseSlice";

export default function AddCourse() {
  const { courseId } = useParams()  // ho to edit mode
  const dispatch = useDispatch()
  const [msg, setMsg] = useState("Loading...")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    dispatch(resetCourseState())
    const load = courseId
      ? apiConnector("GET", courseContentUrl(courseId)).then((res) => {
        dispatch(setCourse(res.data.data.course))
        dispatch(setEditCourse(true))
      })
      : Promise.resolve()
    load.then(() => setReady(true)).catch((e) => setMsg(e.response?.data?.message || "Course load nahi hua"))
  }, [courseId, dispatch])

  return (
    <div className="text-white">
      <h1 className="text-xl font-bold">{courseId ? "Edit Course" : "Add Course"}</h1>
      {ready ? <RenderSteps /> : <p>{msg}</p>}
    </div>
  )
}
