import type { SubjectId } from './catalog.mjs'

export const subjectIntros: Record<SubjectId, string> = {
  os: 'You open a trip photo while music plays. Both apps need the CPU and memory, yet the song should keep playing while the photo waits to load from storage. How does the operating system decide what waits and what runs next?',
  cn: 'Two students start uploading project videos over the same hostel Wi-Fi. When one pauses, can the other use the free capacity right away? The answer depends on how the network shares that link.',
  dbms: 'Asha and Ravi tap Buy on the last seat of a Pune to Mumbai bus. Both screens showed one ticket left. How can the booking service confirm only one purchase even when both requests arrive together?',
  sql: 'A kirana shop owner asks which regular customers spent more than ₹250 this month. Names sit in one table and orders in another. SQL lets you ask that question directly of the stored records.',
  dsa: 'Finding one roll number in a sorted list of ten college admissions takes moments. What changes when that list grows to a million? Counting comparisons tells you when to switch your approach.',
  docker: 'Your college club registration app runs on your laptop, yet fails on a teammate\'s machine with a different runtime. Docker packages the app with the files and runtime it expects so both machines run the same setup.',
  kubernetes: 'Your club keeps three copies of its registration service running during fest sign-ups. One machine stops responding at midnight. What notices the missing copy and starts a replacement on a healthy machine?',
  backend: 'Two shoppers open the same grocery app priced in rupees. Each person should see only their own orders and bills. A backend server receives every request, verifies who sent it, and returns the right records.',
  redis: 'Shoppers keep asking for the same ₹42 product price hundreds of times a minute. Reading it from the database on every request wastes work. A fast, temporary copy in memory helps, as long as you know when to refresh it.',
  rabbitmq: 'A shopper just paid ₹450 for groceries, and the email server is slow right now. Checkout should reply quickly while making sure the receipt still goes out later. How can one service pass that job safely to another?',
  git: 'You fixed a bug in a college event form and began redesigning the layout in the same file. Now you want to share only the fix. Git lets you stage just the changes you choose and compare saved versions later.',
  genai: 'Ask an AI assistant when the train from Nagpur leaves, and it may sound confident even without seeing the timetable. To understand why, start with how it picks the next token and uses the context you supply.',
  'deep-learning': 'A program needs to spot vertical stripes on a classroom chart even in dimmer lighting. Instead of writing a rule for every photograph, you can train a model on examples. First, those pictures must become numbers.',
  'computer-vision': 'A camera records a cricket practice net to track the ball across frames. Before software can draw a box around the ball or measure overlap, it has to read the grid of pixels and coordinates in a single photo.',
}
