import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { buyCourses } from '../../../services/operations/paymentApi'
import { resetCart } from '../../../slices/cartSlice'

const RenderTotalAmount = () => {
  const { total, cart } = useSelector((state) => state.cart)
  const user = useSelector((state) => state.profile.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function handleBuyCourse() {
    setBusy(true)
    await buyCourses(cart.map((c) => c._id), user, () => {
      dispatch(resetCart())
      navigate("/dashboard/enrolled-courses")
    })
    setBusy(false)
  }

  return (
    <div>
      <p>Total : Rs {total}</p>
      <button type="button" disabled={busy} onClick={handleBuyCourse}
        className="rounded-md bg-yellow-300 px-6 py-3 text-[13px] font-bold text-black">
        Buy Now
      </button>
    </div>
  )
}
export default RenderTotalAmount
