export function score(test, answers) {
  let got = 0
  let total = 0
  test.questions.forEach((q, i) => {
    total += q.marks
    if (answers[i] === q.correct) got += q.marks
  })
  return { got, total }
}
