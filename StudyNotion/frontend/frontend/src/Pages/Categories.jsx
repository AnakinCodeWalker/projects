import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { apiConnector } from '../services/apiconnector'
import { CATEGORY_CREATE_API, fetchCourseCategories } from '../services/api'

const load = () => apiConnector("GET", fetchCourseCategories.COURSE_CATEGORIES_API).then((res) => res.data.data.tag || [])

const Categories = () => {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ name: "", description: "" })

  useEffect(() => {
    load().then(setList).catch(() => toast.error("Categories load nahi hui"))
  }, [])

  async function submit(e) {
    e.preventDefault()
    try {
      await apiConnector("POST", CATEGORY_CREATE_API, form)
      setForm({ name: "", description: "" })
      setList(await load())
      toast.success("Category created")
    } catch (error) {
      toast.error(error.response?.data?.message || "Category nahi bani")
    }
  }

  return (
    <div className="space-y-4 border-white  text-white">
      <form onSubmit={submit} className="flex border-white max-w-md flex-col gap-2">
        {Object.keys(form).map((key) => (
          <input key={key} required placeholder={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        ))}
        <button type="submit" className="rounded bg-yellow-300 p-2 font-bold text-black">Create category</button>
      </form>
      {list.map((c) => <p key={c._id}>{c.name} - {c.description}</p>)}
    </div>
  )
}
export default Categories
