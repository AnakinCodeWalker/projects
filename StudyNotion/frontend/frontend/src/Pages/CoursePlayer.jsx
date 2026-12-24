import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ProgressBar from '@ramonak/react-progress-bar'
import toast from 'react-hot-toast'
import { apiConnector } from '../services/apiconnector'
import { courseContentUrl, PROGRESS_API } from '../services/api'

const CoursePlayer = () => {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [progress, setProgress] = useState({ completedVideos: [], progressPercentage: 0 })
  const [active, setActive] = useState(null)
  const [msg, setMsg] = useState("Loading...")

  useEffect(() => {
    apiConnector("GET", courseContentUrl(courseId))
      .then((res) => {
        const c = res.data.data.course
        setCourse(c)
        setActive(c.courseContent.flatMap((s) => s.subSection)[0] || null)
      })
      .catch((e) => setMsg(e.response?.data?.message || "Course load nahi hua"))
    // sirf enrolled student ka progress hota hai
    apiConnector("GET", `${PROGRESS_API}/${courseId}`).then((res) => setProgress(res.data.data)).catch(() => {})
  }, [courseId])

  async function complete() {
    try {
      const res = await apiConnector("POST", PROGRESS_API, { courseId, subSectionId: active._id })
      setProgress(res.data.data)
    } catch (error) {
      toast.error(error.response?.data?.message || "Progress save nahi hua")
    }
  }

  if (!course) return <p className="m-10 text-white">{msg}</p>
  const done = (id) => progress.completedVideos.includes(id)

  return (
    <div className="m-6 flex flex-col gap-6 text-white md:flex-row">
      <aside className="md:w-72">
        <p className="font-bold">{course.courseName}</p>
        <p>{progress.progressPercentage}% complete</p>
        <ProgressBar completed={progress.progressPercentage} isLabelVisible={false} height="8px" />
        {course.courseContent.map((s) => (
          <div key={s._id} className="mt-3">
            <p className="text-gray-400">{s.sectionName}</p>
            {s.subSection.map((l) => (
              <button key={l._id} type="button" onClick={() => setActive(l)}
                className={`block ${active?._id === l._id ? "text-yellow-300" : ""}`}>
                {done(l._id) ? "✓ " : ""}{l.title}
              </button>
            ))}
          </div>
        ))}
      </aside>
      <main className="flex-1">
        {active ? (
          <>
            <video key={active.videoUrl} src={active.videoUrl} controls className="w-full" onEnded={complete} />
            <h2 className="text-xl font-bold">{active.title}</h2>
            <p>{active.description}</p>
            <button type="button" disabled={done(active._id)} onClick={complete}
              className="mt-3 rounded bg-yellow-300 px-4 py-2 font-bold text-black">
              {done(active._id) ? "Completed" : "Mark as complete"}
            </button>
          </>
        ) : <p>No lectures yet</p>}
      </main>
    </div>
  )
}
export default CoursePlayer
