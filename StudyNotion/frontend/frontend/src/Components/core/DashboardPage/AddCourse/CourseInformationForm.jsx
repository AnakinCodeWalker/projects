import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { createCourseInput } from 'anakincodewalker'
import RequirementField from './RequirementField'
import { apiConnector } from '../../../../services/apiconnector'
import { course as api, courseUrl, fetchCourseCategories } from '../../../../services/api'
import { setCourse, setStep } from '../../../../slices/courseSlice'

const fields = [
  ["courseName", "Course Title"],
  ["courseDescription", "Description"],
  ["whatYouWillLearn", "Benefits of the course"],
  ["price", "Price"],
  ["thumbnail", "Thumbnail image URL"],
]

const CourseInformationForm = () => {
  const { course, editCourse } = useSelector((state) => state.course)
  const dispatch = useDispatch()
  const [categories, setCategories] = useState([])
  const categoryId = course?.category?._id || course?.category || ""
  const { register, handleSubmit, setValue, getValues, formState: { errors, isSubmitting } } = useForm({
    defaultValues: course ? { ...course, categoryId } : { tag: [], instructions: [] }
  })

  useEffect(() => {
    apiConnector("GET", fetchCourseCategories.COURSE_CATEGORIES_API)
      .then((res) => setCategories(res.data.data.tag || []))
      .catch(() => toast.error("Categories load nahi hui"))
  }, [])

  // options render hone ke baad hi select ki value set hoti hai
  useEffect(() => {
    setValue("categoryId", categoryId)
  }, [categories, categoryId, setValue])

  const onSubmit = async (data) => {
    const result = createCourseInput.omit({ status: true }).safeParse({ ...data, price: Number(data.price) })
    if (!result.success) return toast.error(result.error.issues[0].message)
    const body = { ...result.data, ...(data.categoryId && { categoryId: data.categoryId }) }
    try {
      const res = editCourse
        ? await apiConnector("PATCH", courseUrl(course._id), body)
        : await apiConnector("POST", api.CREATE, body)
      const saved = res.data.data.updatedCourse || res.data.data.createdCourse
      dispatch(setCourse({ ...saved, courseContent: course?.courseContent || [] }))
      dispatch(setStep(2))
    } catch (error) {
      toast.error(error.response?.data?.message || "Course save nahi hua")
    }
  }

  const list = { register, errors, setValue, getValues }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-md border border-white p-6">
      {fields.map(([name, label]) => (
        <div key={name}>
          <label htmlFor={name}>{label}</label>
          <input id={name} className="w-full rounded-md border border-white" type={name === "price" ? "number" : "text"} step="any"
            {...register(name, { required: true })} />
          {errors[name] && <span>{label} required</span>}
        </div>
      ))}
      <label className="block">Category
        <select {...register("categoryId")} className="ml-2 bg-black">
          <option value="">No category</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </label>
      <RequirementField name="tag" label="Tags" {...list} />
      <RequirementField name="instructions" label="Requirements/Instructions" {...list} />
      <button type="submit" disabled={isSubmitting} className="block rounded-md bg-yellow-300 px-6 py-3 font-bold text-black">Next</button>
    </form>
  )
}
export default CourseInformationForm
