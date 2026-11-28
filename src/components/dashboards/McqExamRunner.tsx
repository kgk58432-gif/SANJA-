import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import type { ExamRecord, ExamResultRecord } from '../../types/academy';

interface McqExamRunnerProps {
  exam: ExamRecord;
  courseTitle: string;
  onCancel: () => void;
  onSubmit: (answers: Record<string, number>) => ExamResultRecord | null;
}

export function McqExamRunner({
  exam,
  courseTitle,
  onCancel,
  onSubmit,
}: McqExamRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [submittedResult, setSubmittedResult] = useState<ExamResultRecord | null>(null);

  const handleFinalSubmit = React.useCallback(() => {
    const res = onSubmit(answers);
    if (res) {
      setSubmittedResult(res);
    }
  }, [answers, onSubmit]);

  useEffect(() => {
    if (submittedResult) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submittedResult]);

  useEffect(() => {
    if (secondsLeft === 0 && !submittedResult) {
      handleFinalSubmit();
    }
  }, [secondsLeft, submittedResult, handleFinalSubmit]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  if (submittedResult) {
    return (
      <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#102C54]/10">
          <div>
            <p className="text-xs font-semibold text-[#2563EB]">{courseTitle} · Automated Exam Result</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#102C54]">
              {exam.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm font-bold">
            {submittedResult.passed ? (
              <span className="inline-flex items-center gap-1.5 text-[#16A36A]">
                <CheckCircle2 className="w-5 h-5" />
                <span>Passed</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5C542]/25 text-[#102C54]">
                <AlertCircle className="w-5 h-5 text-[#102C54]" />
                <span>Needs Improvement</span>
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-5 border-y border-[#102C54]/10">
          <div>
            <p className="text-xs text-[#102C54]/65">Marks Obtained</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
              {submittedResult.score} / {submittedResult.totalMarks}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#102C54]/65">Percentage</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
              {submittedResult.percentage}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#102C54]/65">Letter Grade</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#16A36A]">
              {submittedResult.grade}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#102C54]/65">Passing Threshold</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#102C54]/75 tabular-nums">
              {exam.passingPercentage}%
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-display text-base font-bold text-[#102C54] mb-2">
            Answer Review
          </h3>
          <div className="divide-y divide-[#102C54]/10">
            {exam.questions.map((q, idx) => {
              const chosen = submittedResult.answers[q.id];
              const isCorrect = chosen === q.correctIndex;
              return (
                <div key={q.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#102C54]">
                      {idx + 1}. {q.prompt}
                    </p>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        isCorrect ? 'text-[#16A36A]' : 'text-[#102C54]'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#102C54]/75">
                    Your answer:{' '}
                    <span className="font-semibold text-[#102C54]">
                      {typeof chosen === 'number' ? q.options[chosen] : 'Not answered'}
                    </span>
                    {!isCorrect && (
                      <>
                        {' · '}Correct answer:{' '}
                        <span className="font-bold text-[#16A36A]">
                          {q.options[q.correctIndex]}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#102C54]/10 flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-sm hover:bg-[#138A59] cursor-pointer"
          >
            Back to MCQ Tests &amp; Results
          </button>
        </div>
      </div>
    );
  }

  const question = exam.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl p-5 sm:p-8 space-y-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#102C54]/10">
        <div>
          <p className="text-xs font-semibold text-[#2563EB]">
            {courseTitle} · Question {currentIndex + 1} of {exam.questions.length}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#102C54]">
            {exam.title}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5C542]/25 font-mono text-sm font-bold text-[#102C54] tabular-nums">
            <Clock className="w-4 h-4 text-[#102C54]" />
            <span>{formattedTime}</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold text-[#102C54]/70 hover:text-[#102C54] cursor-pointer"
          >
            Exit Test
          </button>
        </div>
      </div>

      {/* Question Navigator */}
      <div className="flex flex-wrap items-center gap-2">
        {exam.questions.map((q, idx) => {
          const isAnswered = typeof answers[q.id] === 'number';
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Question ${idx + 1}`}
              className={`w-9 h-9 rounded-xl font-mono text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                isCurrent
                  ? 'bg-[#102C54] text-white'
                  : isAnswered
                    ? 'bg-[#16A36A]/15 text-[#16A36A] border border-[#16A36A]/35'
                    : 'bg-[#F5F8FC] text-[#102C54]/70 border border-[#102C54]/10 hover:border-[#2563EB]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
        <span className="ml-auto text-xs font-semibold text-[#102C54]/70 tabular-nums">
          {answeredCount} / {exam.questions.length} answered
        </span>
      </div>

      {/* Active Question */}
      <div className="p-5 sm:p-6 bg-[#F5F8FC] border border-[#102C54]/10 rounded-2xl">
        <p className="font-display text-base sm:text-lg font-bold text-[#102C54]">
          {currentIndex + 1}. {question.prompt}
        </p>

        <div className="mt-5 space-y-3" role="radiogroup" aria-label={`Options for question ${currentIndex + 1}`}>
          {question.options.map((opt, optIdx) => {
            const selected = answers[question.id] === optIdx;
            return (
              <button
                key={optIdx}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() =>
                  setAnswers((prev) => ({
                    ...prev,
                    [question.id]: optIdx,
                  }))
                }
                className={`w-full min-h-[48px] px-4 py-3 text-left rounded-xl border text-sm transition-all flex items-center gap-3 cursor-pointer ${
                  selected
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                    : 'bg-white text-[#102C54] border-[#102C54]/15 hover:border-[#2563EB]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                    selected ? 'bg-[#F5C542] text-[#102C54]' : 'bg-[#F5F8FC] text-[#102C54]'
                  }`}
                >
                  {optionLetters[optIdx]}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Footer: Previous / Next / Submit */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#102C54]/20 text-sm font-semibold text-[#102C54] rounded-xl hover:bg-[#F5F8FC] disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-3">
          {currentIndex < exam.questions.length - 1 && (
            <button
              type="button"
              onClick={() =>
                setCurrentIndex((prev) => Math.min(exam.questions.length - 1, prev + 1))
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2563EB] text-white text-sm font-semibold rounded-xl shadow-xs hover:bg-[#1D4ED8] cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleFinalSubmit}
            className="px-5 py-2.5 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#16A36A]/20 hover:bg-[#138A59] cursor-pointer"
          >
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  );
}
