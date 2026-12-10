import { useLang } from '../i18n/useLang.js'

const options = [
    { en: "Strongly Agree", ar: "موافق جدًا", value: 5 }, 
    { en: "Agree", ar: "موافق", value: 4 }, 
    { en: "Neutral", ar: "محايد", value: 3 }, 
    { en: "Disagree", ar: "غير موافق", value: 2 }, 
    { en: "Strongly Disagree", ar: "غير موافق بشدة", value: 1 }
];



function Quistion({ question, selectedOption, onOptionSelect }) {
  const { lang } = useLang()

  return (
    <div className="quistion p-4 border border-gray-300 rounded-md max-[764px]:p-2">
      <p className="font-bold mb-2">{question[lang] ?? question.en}</p>
      <ul className="w-[80%] flex items-center justify-between gap-2 max-[1024px]:w-full max-[764px]:flex-wrap max-[764px]:text-sm">
        {options.map((option, index) => (
          <li key={index}>
            <button
              className={`p-2 rounded-md cursor-pointer border border-transparent transition-all hover:border-amber-400 max-[764px]:p-1] ${
                selectedOption === option.value
                  ? 'bg-amber-400 text-gray-900 font-bold'
                  : 'bg-gray-200 text-gray-700'
              }`}
              onClick={() => onOptionSelect(option.value)}
            >
              {option[lang] ?? option.en}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Quistion
