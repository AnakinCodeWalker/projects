import { useState } from 'react'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { changePasswordInput } from 'anakincodewalker'
import { apiConnector } from '../services/apiconnector'
import { CHANGE_PASSWORD_API, DELETE_PROFILE_API } from '../services/api'
import LogoutButton from '../Components/Common/LogoutButton'

const empty = { oldPassword: "", newPassword: "", confirmNewPassword: "" }

const Setting = () => {
  const user = useSelector((state) => state.profile.user)
  const [form, setForm] = useState(empty)

  async function submit(e) {
    e.preventDefault()
    const result = changePasswordInput.safeParse({ ...form, email: user.email })
    if (!result.success) return toast.error(result.error.issues[0].message)
    if (form.newPassword !== form.confirmNewPassword) return toast.error("Passwords do not match")
    try {
      await apiConnector("POST", CHANGE_PASSWORD_API, result.data)
      setForm(empty)
      toast.success("Password updated")
    } catch (error) {
      toast.error(error.response?.data?.message || "Password update failed")
    }
  }

  async function deleteAccount() {
    try {
      await apiConnector("POST", DELETE_PROFILE_API)
      localStorage.removeItem("user")
      for (const key of ["cart", "total", "totalItems"]) localStorage.removeItem(key)
      window.location.assign("/")
    } catch (error) {
      toast.error(error.response?.data?.message || "Account delete nahi hua")
    }
  }

  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="flex flex-col gap-6 text-white">
      <form onSubmit={submit} className="flex max-w-md flex-col gap-3">
        {Object.keys(empty).map((key) => (
          <input key={key} type="password" placeholder={key} value={form[key]}
            className="rounded bg-gray-200 p-2 text-black"
            onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        ))}
        <button type="submit" className="rounded bg-yellow-300 p-2 font-bold text-black">Change Password</button>
      </form>
      <LogoutButton />
      <button type="button" className="w-fit text-red-400" onClick={() => (confirmDelete ? deleteAccount() : setConfirmDelete(true))}>
        {confirmDelete ? "Confirm Account Deletion" : "Delete account"}
      </button>
    </div>
  )
}
export default Setting
