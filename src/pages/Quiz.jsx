import { useState } from 'react'
import Progressbar from '../components/Progressbar'
import hermanQuestions from '../assets/data/hermanQuestions.js'
import Quistion from '../components/Question.jsx'
import { Link } from 'react-router-dom'
import personas from '../assets/data/personas'

const QUESTIONS_PER_PAGE = 7

function Quiz() {

  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const totalQuestions = hermanQuestions.length;
  const totalPages = Math.ceil(
    totalQuestions / QUESTIONS_PER_PAGE
  );

  const startIndex = currentPage * QUESTIONS_PER_PAGE;

  const currentQuestions = hermanQuestions.slice(
    startIndex,
    startIndex + QUESTIONS_PER_PAGE
  );

  const answeredCount = Object.keys(answers).length;

  const handleOptionSelect = (questionIndex, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: value
    }));

    setError('')
  }

  const handleNext = () => {
    const allAnswered = currentQuestions.every(
      (_, index) => answers[startIndex + index] !== undefined
    )

    if (!allAnswered) {
      setError('Please answer all questions before proceeding.')
      return
    }

    setError('')

    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1)
    } else {
      setResult(calculateResults());
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 0));
    setError('');
  };
  
  const calculateResults = () => {
    const scores = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
    };

    hermanQuestions.forEach((question, index) => {
      const answer = answers[index];

      if (answer !== undefined && scores[question.type] !== undefined) {
        scores[question.type] += answer;
      }
    });

    const maxScore = Math.max(...Object.values(scores));

    const dominantTypes = Object.keys(scores).filter(
      (type) => scores[type] === maxScore
    );

    return {
      scores,
      dominantTypes,
    };
  };


  const retake = () => {
    setAnswers({});
    setCurrentPage(0);
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (result) {
    const { scores, dominantTypes } = result;
    const max = Math.max(...Object.values(scores), 1);
    return (
      <div className="quiz-result flex flex-col items-center bg-gray-100 mx-auto py-10 min-h-[60vh]">
        <div className="w-[70%] max-[1024px]:w-[95%] bg-white rounded-lg shadow-lg p-8 max-[764px]:p-4">
          <p className="uppercase tracking-widest text-amber-600 text-sm font-bold mb-2">Your quiz result</p>
          <h1 className="text-3xl font-bold mb-4">
            {dominantTypes.length === 1
              ? `You are ${/^[AEIOU]/.test(personas[dominantTypes[0]].name) ? 'an' : 'a'} ${personas[dominantTypes[0]].name} traveler`
              : `You are a mix: ${dominantTypes.map(t => personas[t].name).join(' + ')}`}
          </h1>

          {dominantTypes.map(t => (
            <p key={t} className="text-gray-700 mb-3"><strong>{personas[t].name}:</strong> {personas[t].text}</p>
          ))}

          <div className="my-6 grid gap-3">
            {Object.keys(personas).map(t => (
              <div key={t}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{personas[t].name}</span>
                  <span>{scores[t]}</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div className={`h-full ${dominantTypes.includes(t) ? 'bg-amber-400' : 'bg-gray-400'}`} style={{ width: `${(scores[t] / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            {dominantTypes.map(t => (
              <Link key={t} to={`/destination?persona=${t}`} className="bg-amber-400 font-bold rounded-lg px-5 py-2 text-lg">
                See {personas[t].name} places
              </Link>
            ))}
            <button onClick={retake} className="bg-gray-300 font-bold rounded-lg px-5 py-2 text-lg cursor-pointer">Retake quiz</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz flex flex-col items-center bg-gray-100 mx-auto pt-10">
      <div className="progress w-[70%] flex flex-col items-start gap-1  mb-4 max-[1024px]:w-[95%]">
        <p>You answered {answeredCount} out of {totalQuestions} questions</p>
        <Progressbar completed={answeredCount} total={totalQuestions} />
      </div>

      <div className="quistions w-[70%] bg-white max-[1024px]:w-[95%]">
        <ul className="list-none border border-gray-300 rounded-md p-4 max-[764px]:p-2">
          {currentQuestions.map((question, index) => (
            <li key={startIndex + index} className="mb-4">
              <Quistion question={question.en} selectedOption={answers[startIndex + index] ?? null} onOptionSelect={(value) => handleOptionSelect(startIndex + index, value)} />
            </li>
          ))}
        </ul>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="actions mt-2 mb-2 w-[70%] flex justify-between max-[1024px]:w-[95%]">
        <button
          className="bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
          onClick={handlePrevious}
          disabled={currentPage === 0}
        >
          Previous
        </button>
        <button
          className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600"
          onClick={handleNext}
        >
          {currentPage < totalPages - 1 ? 'Next' : 'Finish'}
        </button>
      </div>
    </div>
  )
}

export default Quiz