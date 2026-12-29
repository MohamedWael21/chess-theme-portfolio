export const caseStudies: Record<
  string,
  { problem: string; built: string; decision: string; result: string }
> = {
  "naqla-ai": {
    problem:
      "Recruiters get hundreds of CVs for one posting and cannot read them all before deciding who to call.",
    built:
      "I built the server's AI layer: a LangGraph graph that loads the application, candidate, job and company, pulls text from the CV PDF, and asks an LLM for a 0 to 100 score with matched and missing skills against a Zod schema. Screening and embedding run on BullMQ queues over Redis with three retries, and an HR assistant answers through a tool-calling agent over applications, CVs and profiles.",
    decision:
      "Screening runs in a worker behind a queue instead of inside the apply request. The API answers once the job is queued, so a slow PDF parse or a provider timeout gets retried rather than costing the candidate their application.",
    result:
      "A recruiter opens a job and sees applicants sorted by score with the reasons and skill gaps attached.",
  },
  "threads-clone": {
    problem:
      "Threads is a feed where a reply is a post too, so the nesting is the part worth getting right.",
    built:
      "Next.js 14 with server actions for every write, Mongoose models for users, threads and communities, Clerk sign-in with a svix-verified webhook that syncs organization events into MongoDB, UploadThing for images, Zod with React Hook Form, and name search with pagination over users and communities.",
    decision:
      "A reply is a Thread document with a parentId, and the parent keeps a children array, so a thread page populates the thread, its replies and their authors in one query and one component renders both. Every comment is a second write to keep that array in step.",
    result:
      "Someone can post, reply to a reply, search people and communities by name, and read a whole thread without a second request.",
  },
  "meeting-scheduler": {
    problem:
      "Agreeing a meeting time over email takes several messages. The app gives a business a public page where a visitor picks a free slot and gets a confirmation.",
    built:
      "Next.js 14 with Kinde auth and route middleware, Firestore for businesses, meeting events, weekly availability and bookings, a slot generator that cuts the meeting's duration across 8am to 10pm, a booking form that disables times already taken for that event that day, and a confirmation email rendered with React Email and sent through Plunk.",
    decision:
      "It has no backend of its own. The booking page reads and writes Firestore with the client SDK and sends the confirmation from the same handler, which keeps it one Next app on one deploy, at the cost of a race if two visitors take the same slot at once.",
    result:
      "A visitor sees only free times and gets an email, and the owner sees the booking and edits weekly availability.",
  },
  "wild-oasis": {
    problem:
      "A hotel's front desk needs one screen for cabins, bookings, guests, check-ins and today's departures instead of a spreadsheet.",
    built:
      "A React and TypeScript dashboard on Supabase: React Query for fetching and mutations with cache invalidation after each write, nested selects that pull a booking with its cabin and guest, pagination with range, Supabase auth, storage buckets for cabin images and avatars, a settings row for nights, guest cap and breakfast price, and dashboard charts.",
    decision:
      "The app talks to Supabase directly and authorization lives in row-level security: every table and both buckets have policies limited to signed-in users, so there is no API server to write and keep in step with the schema.",
    result:
      "A staff member checks a guest in with breakfast added, checks out today's departures, and sees the day's arrivals and departures.",
  },
  sociopedia: {
    problem:
      "A small social network where you add friends and see their posts, built to take auth, feeds and likes all the way through.",
    built:
      "An Express and Mongoose API with JWT middleware reading a Bearer token, bcrypt passwords, user documents holding a friends array, posts with a likes Map keyed by user id, a comments array and multer uploads into the server's public folder. The client is React with Redux Toolkit and MUI.",
    decision:
      "Likes are a Map of user id to boolean instead of an array or a separate collection. Toggling is a get, set or delete on one key, and whether I liked a post is a lookup rather than a scan on every post the feed renders.",
    result:
      "A user registers, adds friends, posts with an image, likes and comments on other posts, and sees their friends and posts on a profile.",
  },
  "ecommerce-platform": {
    problem:
      "A shop needs a catalogue, a cart and orders an admin can move through, not a product list with a buy button.",
    built:
      "An Express and TypeScript API with Mongoose models for users, products and orders, JWT in an httpOnly cookie with an authorizeRoles middleware on admin routes, Cloudinary for images, Stripe PaymentIntents created on the server with the client secret handed to the browser, a query helper for search, filters and pagination, and a React and Redux Toolkit frontend with an admin area for products, orders, users and sales.",
    decision:
      "Each order keeps its own copy of every item's name, price, image and quantity beside the product reference, so editing a price or deleting a product later cannot rewrite what someone was charged.",
    result:
      "A customer searches, filters and pays by card and sees their orders; an admin changes order status, manages products and users, and sees what sold.",
  },
  "banking-platform": {
    problem:
      "A banking dashboard is only worth building if it shows real balances, which means connecting an actual bank account instead of seeding numbers.",
    built:
      "A Next.js app with Appwrite for accounts, sessions and documents, Plaid Link to connect a bank through a link token, public token exchange, accounts and transaction sync, Dwolla for customers, funding sources and transfers, server actions around every provider call, and pages for accounts, history and transfers.",
    decision:
      "Every Plaid and Dwolla call runs in a server action and the Appwrite session secret sits in an httpOnly cookie, so no bank token or provider key reaches the browser. A page then waits on the provider round trip on the server.",
    result:
      "A user links a bank through Plaid, sees their accounts and transactions in one place, and sends a transfer to another account through Dwolla.",
  },
  "real-time-chat": {
    problem:
      "A chat where both people see a message as it is sent, and being offline does not lose it.",
    built:
      "An Express and Socket.io server sharing the HTTP server, a map from user id to socket id, JWT read from a cookie, Mongoose conversation and message models, and a React client with Zustand holding the session. Sending writes the message, then emits it to the receiver's socket, and every connect and disconnect broadcasts who is online.",
    decision:
      "The message is saved to MongoDB first and emitted after. Delivery is a push on top of stored state, so a receiver who was offline finds the message on the next load.",
    result:
      "Two users message each other live, see who is online, and reopen the conversation later with the history intact.",
  },
  memories: {
    problem:
      "A place to post a memory with photos and tags, find it again later and read other people's.",
    built:
      "An Express and Mongoose API with bcrypt passwords, JWT and a Google auth-code sign-in that creates the user on first login, multer uploads into the server's image folder, posts with a title, message, tags and likes, a feed paginated at four per page, one search box that matches the title or any tag, and edit and delete limited to the creator. The client is React with Redux.",
    decision:
      "Images stay on the app's own disk, and replacing or deleting a memory removes the old file with fs.unlinkSync, so storage is a folder rather than a bucket and a second set of credentials.",
    result:
      "A user signs in with a password or Google, posts a memory with an image and tags, finds it later by a word or a tag, and likes or comments on other memories.",
  },
  pokedex: {
    problem:
      "PokeAPI gives you one Pokemon at a time, so comparing two means opening several pages and reading type charts by hand.",
    built:
      "A React and TypeScript app on Vite, Redux Toolkit slices for the compare queue, the saved list, search results and toasts, thunks that fetch PokeAPI, bundled images with a fallback per id, Google sign-in through Firebase Auth, and a Firestore collection holding each saved Pokemon against the signed-in email.",
    decision:
      "Strengths, weaknesses, resistances and vulnerabilities come from a local type chart instead of the API. A comparison needs the cross product of two Pokemon's types, and a local map keeps the compare page instant.",
    result:
      "Someone searches a Pokemon, opens its stats, evolution and matchups, queues a few to compare, and keeps a list that survives a refresh.",
  },
};
