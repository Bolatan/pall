# Ilé-Ifẹ̀ community guide

## Configuration

Set these environment variables in Vercel and redeploy:

- `MONGODB_URI`: existing Atlas database.
- `GROQ_API_KEY`: server-only Groq key.
- `GROQ_MODEL=openai/gpt-oss-20b`: default model.
- `SERPER_API_KEY`: optional server-only Google Search results API key from https://serper.dev/.
- `GOOGLE_SEARCH_DAILY_LIMIT=100`: optional global maximum external searches per UTC day (1 to 1000).

No OpenAI API key, Cloudinary, embedding provider, vector database or subscription module is required. The model identifier includes its publisher name; all AI generation is by Groq. Serper returns Google Search results, not AI answers. Without a Serper key, the assistant still works with the internal content and Groq's general knowledge.

## Answer order

1. Approved public records in `hub_records`.
2. Published, non-sample public website CMS content in `site_cms_items` (all sixteen content sections) and curated public application pages and module descriptions. Internal retrieval looks at both sources and the assistant prefers approved community records when sufficient.
3. Groq's general knowledge, clearly labelled not community-verified.
4. Google Search as a last resort if Groq cannot establish the answer, is unavailable, or independent verification of an official/current detail is needed. Only actual search snippets are passed to Groq, with source links, not full pages or independently verified facts. If Groq cannot synthesise an answer, actual search results and clearly separated general background are displayed. If the search key is not present, a quota is reached, or web search fails, the best available earlier answer is returned.

The assistant excludes unpublished, sample, deleted, private, restricted and members-only records, contact/consent details not designated public, financial transactions, private audience requests and unapproved listings. Website page text is not itself a verified official record. Own-platform URLs returned by Google are excluded to avoid bypassing publication rules.

Search normalizes Yorùbá diacritics, matches keywords and typos, and uses Groq semantic query expansion on weak matches. Ask follow-up questions on /hub/assistant. Four recent exchanges supply context, not evidence. Do not enter personal or sensitive information. When external search is needed the relevant user question may be sent to the search provider; likely personal account and transaction identifiers are screened out. Retrieved platform records and previous assistant answers are not sent to the search provider.

## Administration

Sign in with an authorised administrator account and open /admin/ai. Test Groq connection checks the model independently of knowledge retrieval. The dashboard shows approved community sources, published CMS sources, public page sources, Google Search configuration and usage, answer outcomes, provider attempts, tokens, latency and sanitized errors. Metrics expire after 30 days and don't store questions, answers, URLs, user identifiers or secret keys. Usage metrics are not billing data.

Public requests share 60/hour; signed-in users get 30/hour per account. The global assistant cap is 300/hour. One request may use multiple Groq calls. Search quota is reserved atomically using MongoDB.

## Verification

Run `npm run test:ai` for isolated mocked MongoDB, Groq and Google Search tests. `npm run test:integration` requires a disposable local MongoDB replica set, production build and mock providers. Never point integration tests at production. Verify real Groq/Serper configuration after deployment, and confirm current official facts with an authorised source.
