# cat-react

A beginner-friendly React coin catalogue built with Vite.

## Get started

Install the dependencies, then start the local development server:

```sh
npm install
npx vercel dev
```

Open the local URL printed by Vercel. The form and coin collection call the
`/api/coin-collection` serverless API and store entries in MongoDB. Set
`MONGODB_URI` and your RapidAPI `API_KEY` in `.env.local` before starting.

The optional purchase date is stored in the `purchase_date` field as a Unix
timestamp in seconds, interpreted at midnight UTC. When present, the server
looks up the metal quote for that UTC day and saves it in
`metal_price_at_purchase`.

## Useful commands

- `npm run dev` starts the development server.
- `npm run build` creates a production build in `dist/`.
- `npm run preview` previews that production build.
- `npm run lint` checks the code with Oxlint.

## Learn React

- [Quick Start](https://react.dev/learn)
- [Thinking in React](https://react.dev/learn/thinking-in-react)
