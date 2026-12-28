import type { SubjectId } from './catalog.mjs'

export const subjectIntros: Record<SubjectId, string> = {
  os: 'You open a photo while music plays. Both apps need the processor and memory, yet the song should keep playing while the photo loads. Who decides which program gets a turn?',
  cn: 'Two people start uploading videos over the same connection. If one pauses, can the other use the spare capacity? The answer depends on how the network shares the link.',
  dbms: 'Two people tap Buy on the last available seat. Both screens showed one ticket left. How can the booking service accept exactly one purchase, even when both requests arrive together?',
  sql: 'Your manager asks which salespeople brought in more than 250 this month. The names live in one table and the orders in another. SQL lets you ask that question directly of the stored data.',
  dsa: 'Looking for one name in a list of ten is easy. What happens when the list grows to a million? Counting the comparisons helps you decide when to change your approach.',
  docker: 'Your app runs on your laptop, but a teammate has a different runtime and the app fails to start. Docker lets you package the app with the files and runtime it expects, then run that same package on another compatible machine.',
  kubernetes: 'Your team runs three copies of an app. One machine stops responding at midnight. Who notices the missing copy and starts a replacement on a healthy machine?',
  backend: 'Two people open the same shopping app. Each should see only their own orders. A server needs to receive the request, check who sent it, and return the right records.',
  redis: 'Every visitor asks for the same product price. Reading it from the database thousands of times wastes work. A fast, temporary copy can help, provided you know when to refresh it.',
  rabbitmq: 'A customer has paid, but the email provider is slow. Checkout should finish now, and the receipt still needs to go out. How can one service hand that job to another without losing track of it?',
  git: 'You fixed a bug and started a redesign in the same file. You need to share only the fix. Git lets you choose which changes belong in a saved version and compare those versions later.',
  genai: 'Ask a writing assistant for a train time and it may give you a plausible answer even when it has never seen the timetable. To understand why, look at how it chooses the next piece of text.',
  'deep-learning': 'A camera must recognize the same object in different lighting. Instead of writing a separate rule for every photograph, you can train a model on examples. First, the pictures need to become numbers.',
  'computer-vision': 'A camera records a conveyor belt. To count the caps passing by, software has to find where each cap starts and ends. Begin with the measurements that make up a single picture.',
}
