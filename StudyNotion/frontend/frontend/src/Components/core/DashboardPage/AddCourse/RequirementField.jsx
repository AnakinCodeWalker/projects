import { useEffect, useState } from 'react'

const RequirementField = ({ name, label, register, errors, setValue, getValues }) => {
  const [requirement, setRequirement] = useState("")
  const [list, setList] = useState(() => getValues(name) || [])

  useEffect(() => {
    register(name, { validate: (v) => v?.length > 0 })
  }, [register, name])

  const update = (next) => {
    setList(next)
    setValue(name, next, { shouldValidate: true })
  }
  const add = () => {
    if (!requirement.trim()) return
    update([...list, requirement.trim()])
    setRequirement("")
  }

  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input id={name} className="w-full border-white rounded md border " value={requirement}
        onChange={(e) => setRequirement(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add() } }} />
      <button type="button" className="text-yellow-300" onClick={add}>Add</button>
      <ul>
        {list.map((item, i) => (
          <li key={i}>
            {item}{" "}
            <button type="button" className="text-red-400" onClick={() => update(list.filter((_, j) => j !== i))}>remove</button>
          </li>
        ))}
      </ul>
      {errors[name] && <span>{label} required</span>}
    </div>
  )
}
export default RequirementField
