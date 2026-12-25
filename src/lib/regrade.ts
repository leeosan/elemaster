// 오답 다시 채점 (2026-12-25): wrong_answers 에는 풀 때의 정답(correct_answer)이 남아 있어, 뒤에 정답을 바로잡으면 옛 정답이 보인다.
// 화면·통계는 저장된 값 대신 지금 정답(questions.answer)을 쓰고, 고른 답이 지금 정답과 같아진 기록은 오답에서 뺀다. 기록은 지우지 않는다.
export type WrongRow = { my_answer: number | null; questions: { answer: number } }

export const isStillWrong = (w: WrongRow) => w.my_answer !== w.questions.answer
