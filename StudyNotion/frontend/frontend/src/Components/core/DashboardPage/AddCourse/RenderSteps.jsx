import { FaCheck } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import CourseInformationForm from './CourseInformationForm'
import CourseBuilderForm from './CourseBuilderForm'
import CoursePublishForm from './CoursePublishForm'

const steps = ["Course Information", "Course Builder", "Publish"]

const RenderSteps = () => {
  const { step } = useSelector((state) => state.course)
  return (
    <>
      <div className="my-4 flex gap-6">
        {steps.map((title, i) => (
          <div key={title} className={step === i + 1 ? "text-yellow-300" : "text-gray-400"}>
            {step > i + 1 ? <FaCheck className="inline" /> : i + 1} {title}
          </div>
        ))}
      </div>
      {step === 1 && <CourseInformationForm />}
      {step === 2 && <CourseBuilderForm />}
      {step === 3 && <CoursePublishForm />}
    </>
  )
}
export default RenderSteps
