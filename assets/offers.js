/* EVERYTHING WE OFFER: the one list behind the five doors on the first page and on /ecosystem.
   Change a price, add or delete a line here and both pages follow.
   [picture, name, price, small print, what you get, button, link, status]
   Status: "" = open now. Or words to show, such as "Opening soon" or "Waitlist".
   on:    "2027-01-04" the status goes away on that day.   until: "2027-02-01" the offer leaves on that day.
   Keep free things first, then the lowest price. */
window.OFFERS = [
  { id: "app", name: "eBuilt.app", who: "For your business", pic: "d-otto", note: "Moving up within 30 days? What you paid comes off.", go: "https://ebuilt.app/", offers: [
    ["app-missing", "What’s my business missing?", "Free", "7 taps", "See what’s costing you customers, and what to fix first", "Find out", "https://ebuilt.app/my-store", ""],
    ["app-demo", "See your business as an app", "Free", "", "Put your name on it and click around", "Try it", "https://ebuilt.app/demos", ""],
    ["app-hire", "Hire your first AI employee", "Free", "guide", "Set it up in an afternoon. AI writes your texts, quotes and follow-ups", "Start tonight", "https://ebuilt.app/guide", ""],
    ["app-head", "Get it out of your head", "Free", "just your email", "Your whole business on one page, 3 messages ready to send, and a new AI lesson every week", "Take a look", "https://ebuilt.app/guides", "Opening soon"],
    ["app-mini", "Mini command center", "$79", "once", "Your customers, your jobs and who owes you, in an app with your name", "See it", "https://ebuilt.app/mini-command-center", "Opening soon"],
    ["app-together", "Set it up with me", "$249", "once", "The mini command center, set up together on one call, up to 90 minutes", "Tell me when", "https://ebuilt.app/mini-command-center#together", "Opening soon"],
    ["app-keep", "Keep it running", "$149", "a month", "For after we set it up. Cancel any time", "See it", "https://ebuilt.app/command-center", ""],
    ["app-dfy", "Do it for me", "$1,500", "and up, $3,000 for 2 to 5", "The whole system set up by us, with 30 days of help after", "See what I get", "https://ebuilt.app/command-center", ""],
    ["app-custom", "Custom software", "Fixed price", "in writing, first", "Built around the way you already work, and you own it", "Show me", "https://ebuilt.app/custom-software", ""]
  ] },
  { id: "ins", name: "Insurance OS", who: "For your agency", pic: "d-polly", note: "Pay yearly and 2 months are free. No contract.", go: "https://myinsos.com/", offers: [
    ["ins-learn", "Lessons with Polly", "Free", "no account", "Commissions, chargebacks, licenses and the 2027 Medicare rules", "Start learning", "https://myinsos.com/learn", ""],
    ["ins-demo", "Live demo", "Free", "just your email", "A made-up agency you can click around", "Open the demo", "https://insurance.ebuilt.app/demo", ""],
    ["ins-trial", "14 days free", "Free", "no contract", "Everything that’s live, with your whole team", "Save my spot", "https://insurance.ebuilt.app/signup", "Opens January 4", { on: "2027-01-04" }],
    ["ins-starter", "Starter", "$45", "per user a month", "Leads, SOAs, commissions, carrier statements and payroll you approve", "See pricing", "https://myinsos.com/#pricing", "Opens January 4", { on: "2027-01-04" }],
    ["ins-pro", "Pro", "$65", "per user a month", "Starter, plus the compliance screen, free QA seats and CMS rule alerts", "See pricing", "https://myinsos.com/#pricing", "Opens January 4", { on: "2027-01-04" }],
    ["ins-auto", "Autopilot", "$95", "per user a month", "Pro, plus AI drafts your replies and writes your morning briefing", "See pricing", "https://myinsos.com/#pricing", "Opens January 4", { on: "2027-01-04" }],
    ["ins-found", "Founding agency", "Locked price", "for life", "10 spots. Your price never goes up, and setup is free", "Take a spot", "https://myinsos.com/#pricing", "Until January 31", { until: "2027-02-01" }],
    ["ins-setup", "We set it up for you", "$199 to $999", "once, by team size", "We move your data in. Free on a yearly plan, or as a founding agency", "See pricing", "https://myinsos.com/#pricing", ""],
    ["ins-partner", "Partners", "You earn 30%", "for 12 months", "Of the plan, for every agency you send", "Get your link", "https://myinsos.com/partners", ""]
  ] },
  { id: "me", name: "eBuilt.me", who: "For your own life", pic: "d-fairy", note: "The first 500 members keep their price forever.", go: "https://ebuilt.me/", offers: [
    ["me-wall", "Moving wallpapers", "Free", "just your email", "56 of them, and a new one every month", "Get them", "https://ebuilt.me/wallpapers/", ""],
    ["me-pal", "Feed your pal", "Free", "no account", "Five little games. Win coins, feed your pal", "Play", "https://ebuilt.me/games/", ""],
    ["me-tree", "Fernella’s treehouse", "Free", "no account", "A neighbor in every bottle", "Climb up", "https://ebuilt.me/treehouse", ""],
    ["me-week", "Your first week", "Free", "7 days, no card", "Five taps to find your character, and the app is set up for you", "Find my character", "https://ebuilt.me/#quiz", ""],
    ["me-basic", "Basic", "$39", "a year, or $4.99 a month", "To-dos, calendar, notes, habits and what’s safe to spend", "See plans", "https://ebuilt.me/#plans", ""],
    ["me-heart", "Heart & Stars+", "$5.99", "a month on Basic", "More messages a day about feelings and your stars. Included in Plus", "See plans", "https://ebuilt.me/#plans", ""],
    ["me-plus", "Plus", "$79", "a year, or $9.99 a month", "All 62 themes, bank balances, food, workouts and your birth chart", "See plans", "https://ebuilt.me/#plans", ""],
    ["me-family", "Family", "$139", "a year, or $16.99 a month", "Everything in Plus, for up to 6 people, with kid profiles and group chat", "See plans", "https://ebuilt.me/#plans", ""]
  ] },
  { id: "kids", name: "eBuilt.me Kids", who: "For ages 4 to 6", pic: "d-dragon", note: "No ads, no strangers, and children never sign up.", go: "https://ebuilt.me/kids", offers: [
    ["kids-book", "A whole picture book", "Free", "no account", "The Artist Who Saw Things Differently, to read or print", "Read it tonight", "https://ebuilt.me/kids/free", ""],
    ["kids-games", "Games and the Wonder Corner", "Free", "no account", "Four games and seven rooms to draw, fold and puzzle", "Play", "https://ebuilt.me/kids/play", ""],
    ["kids-schools", "Libraries and schools", "Free", "print all you need", "A 20-minute storytime, ready to go", "Get it", "https://ebuilt.me/kids/free#schools", ""],
    ["kids-goat", "It Wasn’t Me, Said the Goat", "In the Library", "first pages to try", "A book you play, for ages 4 to 6", "Read the first pages", "https://ebuilt.me/kids/books/it-wasnt-me-said-the-goat", ""],
    ["kids-library", "The Little World Library", "$12.99", "a month, or $99 a year", "Every book, and a new one every month, with things to print", "Join", "https://ebuilt.me/kids/library", ""]
  ] },
  { id: "street", name: "Also on the street", who: "To watch and to wait for", pic: "d-straw", note: "The waitlist is just your email. Nothing to pay.", go: "", offers: [
    ["street-dain", "DAINNERVERSE", "Free", "to watch", "Twin sisters, separated as babies. A story world in short episodes", "@dainnerverse", "", ""],
    ["street-squimsy", "Squimsy", "Waitlist", "opens October 2027", "Collectible squishies, and first dibs on the launch", "Get in line", "https://squimsyshop.com/", ""]
  ] }
];
