import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { apiConnector } from '../../../../services/apiconnector'
import { course as api } from '../../../../services/api'
import { setCourse, setStep } from '../../../../slices/courseSlice'

const btn = "rounded bg-yellow-300 px-4 py-2 font-bold text-black"

const CourseBuilderForm = () => {
  const { course } = useSelector((state) => state.course)
  const dispatch = useDispatch()
  const [sections, setSections] = useState(course.courseContent || [])
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)

  // steps badalne par sections gayab na ho
  useEffect(() => {
    dispatch(setCourse({ ...course, courseContent: sections }))
  }, [sections])  // eslint-disable-line react-hooks/exhaustive-deps

  async function run(task) {
    setBusy(true)
    try {
      await task()
    } catch (error) {
      toast.error(error.response?.data?.message || "Request failed")
    } finally {
      setBusy(false)
    }
  }

  const change = (id, fn) => setSections((all) => all.map((s) => (s._id === id ? fn(s) : s)))

  const addSection = () => name.trim() && run(async () => {
    const res = await apiConnector("POST", `${api.SECTION}/create`, { sectionName: name, courseId: course._id })
    const s = res.data.data.createdSection
    setSections((all) => [...all, { ...s, subSection: [] }])
    setName("")
  })

  const rename = (s) => run(async () => {
    await apiConnector("POST", `${api.SECTION}/update`, { sectionId: s._id, sectionName: s.sectionName })
    toast.success("Section updated")
  })

  const removeSection = (id) => run(async () => {
    await apiConnector("DELETE", `${api.SECTION}/delete/${id}`)
    setSections((all) => all.filter((s) => s._id !== id))
  })

  const addLecture = (e, sectionId) => {
    e.preventDefault()
    const form = e.target
    const body = new FormData(form)
    body.append("sectionId", sectionId)
    run(async () => {
      const res = await apiConnector("POST", `${api.SUBSECTION}/create`, body)
      const sub = res.data.data.subSectionDetails
      change(sectionId, (s) => ({ ...s, subSection: [...s.subSection, sub] }))
      form.reset()
    })
  }

  const removeLecture = (sectionId, id) => run(async () => {
    await apiConnector("DELETE", `${api.SUBSECTION}/delete/${id}`, { sectionId })
    change(sectionId, (s) => ({ ...s, subSection: s.subSection.filter((x) => x._id !== id) }))
  })

  const updateLecture = (e, sectionId, subSectionId) => {
    e.preventDefault()
    const body = new FormData(e.target)
    body.append("subSectionId", subSectionId)
    if (!body.get("video")?.size) body.delete("video")
    run(async () => {
      const res = await apiConnector("PATCH", `${api.SUBSECTION}/update`, body)
      const sub = res.data.data.updatedSubSection
      change(sectionId, (s) => ({ ...s, subSection: s.subSection.map((x) => (x._id === sub._id ? sub : x)) }))
      toast.success("Lecture updated")
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <input className="w-full" placeholder="Section name" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="button" disabled={busy} className={btn} onClick={addSection}>Add Section</button>
      </div>
      {sections.map((s) => (
        <div key={s._id} className="space-y-2 rounded border border-gray-700 p-4">
          <input value={s.sectionName} onChange={(e) => change(s._id, (x) => ({ ...x, sectionName: e.target.value }))} />
          <button type="button" disabled={busy} onClick={() => rename(s)}>Save</button>{" "}
          <button type="button" disabled={busy} className="text-red-400" onClick={() => removeSection(s._id)}>Delete</button>
          {s.subSection.map((sub) => (
            <div key={sub._id}>
              {sub.title}{" "}
              <button type="button" disabled={busy} className="text-red-400" onClick={() => removeLecture(s._id, sub._id)}>remove</button>
              <details>
                <summary>edit</summary>
                <form onSubmit={(e) => updateLecture(e, s._id, sub._id)} className="flex flex-col gap-2 text-base">
                  <input name="title" defaultValue={sub.title} required />
                  <input name="description" defaultValue={sub.description} required />
                  <input name="timeDuration" defaultValue={sub.timeDuration} required />
                  <input name="video" type="file" accept="video/*" />
                  <button type="submit" disabled={busy} className={btn}>Update Lecture</button>
                </form>
              </details>
            </div>
          ))}
          <form onSubmit={(e) => addLecture(e, s._id)} className="flex flex-col gap-2 text-base">
            <input name="title" placeholder="Lecture title" required />
            <input name="description" placeholder="Description" required />
            <input name="timeDuration" placeholder="Duration" required />
            <input name="video" type="file" accept="video/*" required />
            <button type="submit" disabled={busy} className={btn}>{busy ? "Wait..." : "Add Lecture"}</button>
          </form>
        </div>
      ))}
      <button type="button" disabled={busy} onClick={() => dispatch(setStep(1))}>Back</button>{" "}
      <button type="button" disabled={busy} className={btn} onClick={() => dispatch(setStep(3))}>Next</button>
    </div>
  )
}
export default CourseBuilderForm
