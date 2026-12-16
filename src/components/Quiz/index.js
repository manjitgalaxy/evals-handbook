import React, {useState} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

/**
 * "Test yourself" block at the end of a lesson.
 *
 *   <Quiz questions={[
 *     {
 *       q: 'Which grader is cheapest to run?',
 *       options: ['LLM-as-a-judge', 'Exact match', 'Human review'],
 *       answer: 1,                      // index of the correct option
 *       explain: 'Exact match is plain code: no API calls.',
 *     },
 *   ]} />
 */
export default function Quiz({questions = [], title = 'Test yourself'}) {
  const [picked, setPicked] = useState(() => questions.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;

  const choose = (qi, oi) =>
    setPicked((prev) => (prev[qi] !== null ? prev : prev.map((p, i) => (i === qi ? oi : p))));

  return (
    <section className={styles.quiz} aria-label={title}>
      <h2 className={styles.title}>{title}</h2>
      <ol className={styles.questions}>
        {questions.map((question, qi) => {
          const choice = picked[qi];
          const done = choice !== null;
          return (
            <li key={qi} className={styles.question}>
              <p className={styles.prompt}>{question.q}</p>
              <div className={styles.options} role="group" aria-label={`Answers for question ${qi + 1}`}>
                {question.options.map((option, oi) => {
                  const isAnswer = oi === question.answer;
                  const isChoice = oi === choice;
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={clsx(
                        styles.option,
                        done && isAnswer && styles.correct,
                        done && isChoice && !isAnswer && styles.wrong,
                      )}
                      aria-pressed={isChoice}
                      disabled={done}
                      onClick={() => choose(qi, oi)}>
                      <span className={styles.marker} aria-hidden="true">
                        {done && isAnswer ? '✓' : done && isChoice ? '✗' : String.fromCharCode(65 + oi)}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>
              {done && (
                <p className={clsx(styles.feedback, choice === question.answer ? styles.feedbackOk : styles.feedbackBad)} role="status">
                  <strong>{choice === question.answer ? 'Correct.' : 'Not quite.'}</strong> {question.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <div className={styles.footer}>
        <span>
          {answered === questions.length
            ? `You scored ${correct} out of ${questions.length}.`
            : `${answered} of ${questions.length} answered`}
        </span>
        {answered > 0 && (
          <button type="button" className="button button--sm button--outline button--primary" onClick={() => setPicked(questions.map(() => null))}>
            Try again
          </button>
        )}
      </div>
    </section>
  );
}
