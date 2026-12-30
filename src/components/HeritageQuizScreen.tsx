import React, { useState } from 'react';
import { HERITAGE_QUIZ_QUESTIONS } from '../data/heritageData.ts';
import { Award, CheckCircle, XCircle, RotateCcw, Sparkles, Loader2, History } from 'lucide-react';
import { ScrollReveal } from './ScrollAnimations.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useUserData } from '../context/UserDataContext.tsx';
import { formatFirestoreDate } from '../services/firestoreService.ts';

export const HeritageQuizScreen: React.FC<{
  onOpenAIModal: (query: string) => void;
  onNavigateToAuth?: (mode?: 'signin' | 'signup' | 'forgot') => void;
}> = ({ onOpenAIModal, onNavigateToAuth }) => {
  const { isAuthenticated } = useAuth();
  const { quizAttempts, quizLoading, quizError, saveQuizAttempt } = useUserData();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [recordedAnswers, setRecordedAnswers] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const question = HERITAGE_QUIZ_QUESTIONS[currentQuestionIndex];
  const bestAttempt = quizAttempts.reduce(
    (best, curr) => (!best || curr.percentage > best.percentage ? curr : best),
    null as (typeof quizAttempts)[number] | null
  );

  const handleSelectOption = (idx: number) => {
    if (isSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);
    setRecordedAnswers((prev) => [...prev, selectedOption]);
    if (selectedOption === question.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex + 1 < HERITAGE_QUIZ_QUESTIONS.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      setQuizCompleted(true);
      const total = HERITAGE_QUIZ_QUESTIONS.length;
      const rankTitle = score >= 5 ? 'Grand Epigraphist' : score >= 3 ? 'Curatorial Adept' : 'Cultural Explorer';
      if (isAuthenticated) {
        setSavingAttempt(true);
        setSaveMessage(null);
        const res = await saveQuizAttempt({
          score,
          totalQuestions: total,
          percentage: Math.round((score / total) * 100),
          rankTitle,
          answers: recordedAnswers,
        });
        setSavingAttempt(false);
        setSaveMessage(
          res.success
            ? 'Quiz result saved to your Cloud Firestore scholar record.'
            : res.error || 'Could not save quiz progress.'
        );
      } else {
        setSaveMessage('Sign in to save your quiz history and best score to Cloud Firestore.');
      }
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setRecordedAnswers([]);
    setQuizCompleted(false);
    setSaveMessage(null);
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-5 lg:px-12 py-10 flex flex-col gap-10">
      {/* Header */}
      <ScrollReveal className="max-w-3xl flex flex-col gap-3">
        <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
          Sovereign Knowledge Test
        </span>
        <h1 className="font-serif text-headline-xl-mobile lg:text-headline-xl text-[#1d1b18] dark:text-[#f6efe9] font-bold">
          HeritageX Scholar <span className="italic text-[#8b4c00] dark:text-[#ffb778] font-normal">Challenge</span>
        </h1>
        <p className="text-[16px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
          Test your discernment on ancient temple architecture, epigraphic chronologies, and registered GI crafts of Bharat.
        </p>
      </ScrollReveal>

      {!quizCompleted ? (
        <ScrollReveal delay={0.1}>
          <div className="max-w-3xl mx-auto w-full rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-md p-6 lg:p-8 flex flex-col gap-6">
          {/* Progress bar */}
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#57423b] dark:text-[#d6c6be]">
            <span>Question {currentQuestionIndex + 1} of {HERITAGE_QUIZ_QUESTIONS.length}</span>
            <span>Current Score: {score} pts</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#f3ede7] dark:bg-[#2c221d] overflow-hidden">
            <div
              className="h-full bg-[#9f3c16] transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / HERITAGE_QUIZ_QUESTIONS.length) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <h2 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9] leading-snug">
            {question.question}
          </h2>

          {/* Options */}
          <div className="flex flex-col gap-3">
            {question.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              let btnStyle = "bg-[#f9f2ed] dark:bg-[#221a16] border-[#dec0b7]/40 dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] hover:bg-[#f3ede7] dark:hover:bg-[#2d221d]";

              if (isSubmitted) {
                if (idx === question.correctAnswer) {
                  btnStyle = "bg-emerald-100 dark:bg-emerald-950/70 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-bold";
                } else if (isSelected && idx !== question.correctAnswer) {
                  btnStyle = "bg-rose-100 dark:bg-rose-950/70 border-rose-400 text-rose-950 dark:text-rose-200 line-through";
                } else {
                  btnStyle = "opacity-50 bg-[#f9f2ed] dark:bg-[#221a16] border-[#dec0b7]/20 dark:border-[#43352f]/40 text-[#57423b] dark:text-[#d6c6be]";
                }
              } else if (isSelected) {
                btnStyle = "bg-[#ffdbcf] dark:bg-[#3d1b10] border-[#9f3c16] dark:border-[#ff8b66] text-[#390c00] dark:text-[#ffb59c] font-bold shadow-xs";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isSubmitted}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between text-[15px] cursor-pointer ${btnStyle}`}
                >
                  <span>{option}</span>
                  {isSubmitted && idx === question.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {isSubmitted && isSelected && idx !== question.correctAnswer && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box when submitted */}
          {isSubmitted && (
            <div className="p-4 rounded-xl bg-[#f3ede7] dark:bg-[#241c18] border border-[#dec0b7]/60 dark:border-[#43352f] flex flex-col gap-2 text-[13px] animate-in fade-in">
              <span className="text-[11px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778]">Curator's Explanation</span>
              <p className="text-[#1d1b18] dark:text-[#f6efe9] leading-relaxed">{question.explanation}</p>
              <p className="text-[#57423b] dark:text-[#d6c6be] italic mt-1 font-medium">Insight: {question.curatorInsight}</p>
            </div>
          )}

          {/* Submit or Next Button */}
          <div className="pt-2 flex items-center justify-end gap-3">
            {!isSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="px-6 py-2.5 rounded-lg bg-[#9f3c16] disabled:opacity-40 text-white text-[14px] font-bold hover:bg-[#bf542c] transition-colors cursor-pointer"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-lg bg-[#9f3c16] text-white text-[14px] font-bold hover:bg-[#bf542c] transition-colors cursor-pointer"
              >
                {currentQuestionIndex + 1 < HERITAGE_QUIZ_QUESTIONS.length ? 'Next Question →' : 'See Results'}
              </button>
            )}
          </div>
        </div>
      </ScrollReveal>
      ) : (
        /* Certificate & Results Screen */
        <ScrollReveal direction="up">
          <div className="max-w-2xl mx-auto w-full rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border-2 border-[#9f3c16] dark:border-[#ff8b66] shadow-xl p-8 lg:p-12 flex flex-col items-center text-center gap-6 relative">
          <div className="w-16 h-16 rounded-full bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] flex items-center justify-center">
            <Award className="w-10 h-10" />
          </div>

          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#8b4c00] dark:text-[#ffb778] font-bold">
              National Heritage Registry Certificate
            </span>
            <h2 className="font-serif text-[28px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mt-1">
              Archival Scholar of Bharat
            </h2>
            <p className="text-[14px] text-[#57423b] dark:text-[#d6c6be] mt-1">
              Presented for discerning mastery in India's Classical Architecture &amp; Living Epigraphy
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f] w-full flex items-center justify-around">
            <div>
              <span className="text-[11px] text-[#8a726a] dark:text-[#beada4] uppercase font-bold">Score</span>
              <p className="font-serif text-[24px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                {score} / {HERITAGE_QUIZ_QUESTIONS.length}
              </p>
            </div>
            <div className="h-8 w-px bg-[#dec0b7]/60 dark:bg-[#43352f]" />
            <div>
              <span className="text-[11px] text-[#8a726a] dark:text-[#beada4] uppercase font-bold">Scholar Rank</span>
              <p className="text-[16px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                {score >= 5 ? 'Grand Epigraphist' : score >= 3 ? 'Curatorial Adept' : 'Cultural Explorer'}
              </p>
            </div>
          </div>

          {savingAttempt ? (
            <div className="inline-flex items-center gap-2 text-[12px] text-[#8a726a]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9f3c16]" />
              <span>Saving progress to Cloud Firestore...</span>
            </div>
          ) : saveMessage ? (
            <div className="flex flex-col items-center gap-2">
              <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{saveMessage}</p>
              {!isAuthenticated && onNavigateToAuth && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateToAuth('signin')}
                    className="px-3.5 py-1.5 rounded-lg bg-[#9f3c16] text-white text-[12px] font-bold cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToAuth('signup')}
                    className="px-3.5 py-1.5 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-bold cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              )}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#ede7e2] dark:bg-[#281e1a] hover:bg-[#dec0b7]/50 dark:hover:bg-[#342721] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Challenge</span>
            </button>
            <button
              onClick={() => onOpenAIModal("I want to learn more about the Kailasa temple and Chola architecture to improve my score")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask Heritage AI for Deep Study</span>
            </button>
          </div>
        </div>
      </ScrollReveal>
      )}

      {/* Saved Quiz Progress History (Authenticated Users) */}
      {isAuthenticated && (
        <ScrollReveal className="max-w-3xl mx-auto w-full rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
              <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                Your Saved Quiz History
              </h3>
            </div>
            {bestAttempt && (
              <span className="text-[12px] font-bold text-[#8b4c00] dark:text-[#ffb778]">
                Best: {bestAttempt.score}/{bestAttempt.totalQuestions} ({bestAttempt.percentage}%)
              </span>
            )}
          </div>
          {quizLoading ? (
            <div className="text-[12px] text-[#8a726a] flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading quiz history...
            </div>
          ) : quizError ? (
            <p className="text-[12px] text-red-700 dark:text-red-300">{quizError}</p>
          ) : quizAttempts.length === 0 ? (
            <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be]">
              Complete your first quiz challenge to record your score in Cloud Firestore.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {quizAttempts.slice(0, 5).map((attempt) => (
                <div
                  key={attempt.attemptId}
                  className="p-3 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex items-center justify-between text-[13px]"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-[#1d1b18] dark:text-[#f6efe9]">{attempt.rankTitle}</span>
                    <span className="text-[11px] text-[#8a726a] dark:text-[#a8978e]">
                      {formatFirestoreDate(attempt.completedAt)}
                    </span>
                  </div>
                  <span className="font-serif text-[17px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                    {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScrollReveal>
      )}
    </div>
  );
};
