// Turns raw progress into the numbers shown on the dashboard.

export function summarize(lessons, progress) {
  const read = lessons.filter((l) => progress.lessons[l.id]).length;
  const results = lessons.map((l) => progress.quizzes[l.id]).filter(Boolean);
  const average = results.length
    ? Math.round((results.reduce((sum, r) => sum + r.best / r.total, 0) / results.length) * 100)
    : null;
  return {
    read,
    taken: results.length,
    perfect: results.filter((r) => r.best === r.total).length,
    average,
    // Reading a lesson and taking its quiz each count as one step.
    percent: Math.round(((read + results.length) / (lessons.length * 2)) * 100),
  };
}

/** Finish what's started, then the next new lesson, then the weakest quiz. */
export function nextStep(lessons, progress) {
  const quizDue = lessons.find((l) => progress.lessons[l.id] && !progress.quizzes[l.id]);
  if (quizDue) return { lesson: quizDue, page: "quiz", action: "Take the quiz", reason: "You've read this one. See what stuck." };

  const unread = lessons.find((l) => !progress.lessons[l.id]);
  if (unread) return { lesson: unread, page: "learn", action: "Read the lesson", reason: `${unread.minutes} minute read.` };

  const share = (l) => progress.quizzes[l.id].best / progress.quizzes[l.id].total;
  const weakest = lessons.reduce((low, l) => (share(l) < share(low) ? l : low));
  if (share(weakest) < 1) {
    const { best, total } = progress.quizzes[weakest.id];
    return { lesson: weakest, page: "quiz", action: "Try the quiz again", reason: `Your best so far is ${best} of ${total}.` };
  }
  return null;
}
