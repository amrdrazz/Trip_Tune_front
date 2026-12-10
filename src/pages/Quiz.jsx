import { useState } from 'react'
import Progressbar from '../components/Progressbar'
import hermanQuestions from '../assets/data/hermanQuestions.js'
import Quistion from '../components/Question.jsx'
import { Link } from 'react-router-dom'
import personas, { personaName, personaText } from '../assets/data/personas'
import usePageTitle from '../hooks/usePageTitle'
import { api, getToken, saveUser, setPendingPersona } from '../api'
import { useLang } from '../i18n/useLang.js'

const QUESTIONS_PER_PAGE = 7

function Quiz() {
  const { lang, t } = useLang()
  usePageTitle(t('title.quiz'))

  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [saveState, setSaveState] = useState(''); // saving | saved | error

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
      setError(t('quiz.answerAll'))
      return
    }

    setError('')

    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1)
    } else {
      const outcome = calculateResults();
      setResult(outcome);
      keepResult(outcome);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Signed in: save the result to the account. Guest: keep it until they sign up.
  const keepResult = async (outcome) => {
    const vibe = personas[outcome.dominantTypes[0]]?.vibe
    if (!vibe) return
    if (!getToken()) {
      setPendingPersona(vibe)
      return
    }
    setSaveState('saving')
    try {
      const { user } = await api.updateMe({ personality: vibe })
      saveUser(user)
      setSaveState('saved')
    } catch {
      setSaveState('error')
    }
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
    const nameOf = (type) => personaName(personas[type], lang);
    return (
      <div className="quiz-result flex flex-col items-center bg-gray-100 mx-auto py-10 min-h-[60vh]">
        <div className="w-[70%] max-[1024px]:w-[95%] bg-white rounded-lg shadow-lg p-8 max-[764px]:p-4">
          <p className="uppercase tracking-widest text-amber-600 text-sm font-bold mb-2">{t('result.eyebrow')}</p>
          <h1 className="text-3xl font-bold mb-4">
            {dominantTypes.length === 1
              ? t('result.single', { article: /^[AEIOU]/.test(nameOf(dominantTypes[0])) ? 'an' : 'a', name: nameOf(dominantTypes[0]) })
              : t('result.mix', { names: dominantTypes.map(nameOf).join(' + ') })}
          </h1>

          {dominantTypes.map(t2 => (
            <p key={t2} className="text-gray-700 mb-3"><strong>{nameOf(t2)}:</strong> {personaText(personas[t2], lang)}</p>
          ))}

          <div className="my-6 grid gap-3">
            {Object.keys(personas).map(t2 => (
              <div key={t2}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{nameOf(t2)}</span>
                  <span>{scores[t2]}</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div className={`h-full ${dominantTypes.includes(t2) ? 'bg-amber-400' : 'bg-gray-400'}`} style={{ width: `${(scores[t2] / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          {getToken() ? (
            <p className="mb-4 text-gray-700">
              {saveState === 'saving' && t('result.saving')}
              {saveState === 'saved' && t('result.saved')}
              {saveState === 'error' && t('result.saveError')}
            </p>
          ) : (
            <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
              <p className="font-bold mb-1">{t('result.keepTitle')}</p>
              <p className="text-gray-700 mb-3">
                {t('result.keepText', { name: nameOf(dominantTypes[0]) })}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/register" className="btn-primary">{t('nav.signup')}</Link>
                <Link to="/login" className="btn-secondary">{t('nav.login')}</Link>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {dominantTypes.map(t2 => (
              <Link key={t2} to={`/destination?persona=${t2}`} className="btn-primary text-lg">
                {t('result.seePlaces', { name: nameOf(t2) })}
              </Link>
            ))}
            <button onClick={retake} className="btn-secondary text-lg">{t('result.retake')}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz flex flex-col items-center bg-gray-100 mx-auto pt-10">
      <div className="progress w-[70%] flex flex-col items-start gap-1  mb-4 max-[1024px]:w-[95%]">
        <p>{t('quiz.progress', { answered: answeredCount, total: totalQuestions })}</p>
        <Progressbar completed={answeredCount} total={totalQuestions} />
      </div>

      <div className="quistions w-[70%] bg-white max-[1024px]:w-[95%]">
        <ul className="list-none border border-gray-300 rounded-md p-4 max-[764px]:p-2">
          {currentQuestions.map((question, index) => (
            <li key={startIndex + index} className="mb-4">
              <Quistion question={question} selectedOption={answers[startIndex + index] ?? null} onOptionSelect={(value) => handleOptionSelect(startIndex + index, value)} />
            </li>
          ))}
        </ul>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="actions mt-2 mb-2 w-[70%] flex justify-between max-[1024px]:w-[95%]">
        <button
          className="btn-secondary"
          onClick={handlePrevious}
          disabled={currentPage === 0}
        >
          {t('quiz.previous')}
        </button>
        <button
          className="btn-primary"
          onClick={handleNext}
        >
          {currentPage < totalPages - 1 ? t('quiz.next') : t('quiz.finish')}
        </button>
      </div>
    </div>
  )
}

export default Quiz
