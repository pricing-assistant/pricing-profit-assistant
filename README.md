# Pricing Profit Assistant — Public Test Version

This version is intentionally simple. It does two things only:

1. Helps a business owner price a product/service using their costs and chosen profit margin.
2. Helps them set a profit or revenue target and shows the number of sales they need, their current capacity, and what would need to change if the numbers do not fit.

It does not try to create the business strategy. The next step is the Chioma strategy session.

## User flow
Pricing → Target → What the numbers mean → Book a strategy session with Chioma

## Important
- No OpenAI API key is needed.
- Pricing and target numbers are kept in the user's browser using localStorage.
- Each user gets their own browser's numbers.
- “Start over” clears the saved pricing numbers on that browser.
- The Pricing for Profit Blueprint is available from the pricing page.

## Run
1. Extract the ZIP.
2. Open Command Prompt in the extracted folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.
