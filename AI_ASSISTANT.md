# Ilé-Ifẹ̀ community guide

## Configuration

Set these environment variables in Vercel and redeploy:

- `MONGODB_URI`: existing Atlas database.
- `GROQ_API_KEY`: server-only Groq key.
- `GROQ_MODEL=openai/gpt-oss-20b`: default model.
- `TAVILY_API_KEY`: recommended optional server-only key from https://app.tavily.com/. Basic search uses one credit; the free account offers 1,000 credits/month without a card.
- `BRAVE_SEARCH_API_KEY`: optional Brave Search key from https://api-dashboard.search.brave.com/. Its Search plan includes monthly free credits; select zero prepaid spend if you want a no-cost account (card verification may be required).
- `SERPER_API_KEY`: optional existing key from https://serper.dev/. Retained as a further fallback.
- `WEB_SEARCH_DAILY_LIMIT=25`: recommended shared cap on upstream attempts per UTC day (1 to 1000). A 31-day month is at most 775 attempts. Legacy `GOOGLE_SEARCH_DAILY_LIMIT` remains supported if the new setting is absent.

Set only the provider keys you want to use, as Vercel secrets, and redeploy. Priority is Tavily → Brave → Serper. An unconfigured provider is skipped; a failed request or no usable results tries the next configured provider, subject to the shared limit. Each upstream attempt counts, including fallback attempts. Keep provider-specific account spending limits at zero or within free credit allowances; the application cap does not account for usage from other applications or guarantee zero charges.

No OpenAI API key, Cloudinary, embedding provider, vector database or subscription module is required. The model identifier includes its publisher name; all AI generation is by Groq. These providers return external search evidence, not independently verified answers. Without any search key, the assistant still works with the internal content and Groq's general knowledge.

## Answer order

1. Approved public records in `hub_records`.
2. Published, non-sample public website CMS content in `site_cms_items` (all sixteen content sections) and curated public application pages and module descriptions. Internal retrieval looks at both sources and the assistant prefers approved community records when sufficient.
3. Groq's general knowledge, clearly labelled not community-verified.
4. External web search as a last resort if Groq cannot establish the answer, is unavailable, or independent verification of an official/current detail is needed. Only actual search excerpts are passed to Groq, with source links, not full pages or independently verified facts. If Groq cannot synthesise an answer, actual search results and clearly separated general background are displayed. If the search key is not present, a quota is reached, or web search fails, the best available earlier answer is returned.

The assistant excludes unpublished, sample, deleted, private, restricted and members-only records, contact/consent details not designated public, financial transactions, private audience requests and unapproved listings. Website page text is not itself a verified official record. Own-platform URLs returned by external search are excluded to avoid bypassing publication rules.

Search normalizes Yorùbá diacritics, matches keywords and typos, and uses Groq semantic query expansion on weak matches. Ask follow-up questions on /hub/assistant. Four recent exchanges supply context, not evidence. Do not enter personal or sensitive information. When external search is needed the relevant user question may be sent to the search provider; likely personal account and transaction identifiers are screened out. Retrieved platform records and previous assistant answers are not sent to the search provider.

## Administration

Sign in with an authorised administrator account and open /admin/ai. Test Groq connection checks the model independently of knowledge retrieval. The dashboard shows approved community sources, published CMS sources, public page sources, web search provider configuration and per-provider usage, answer outcomes, provider attempts, tokens, latency and sanitized errors. Metrics expire after 30 days and don't store questions, answers, URLs, user identifiers or secret keys. Usage metrics are not billing data.

Public requests share 60/hour; signed-in users get 30/hour per account. The global assistant cap is 300/hour. One request may use multiple Groq calls. Search quota is reserved atomically using MongoDB.

## Verification

Run `npm run test:search` for provider fallback, quota and privacy checks; run `npm run test:ai` for isolated mocked MongoDB, Groq and web search tests. `npm run test:integration` requires a disposable local MongoDB replica set, production build and mock providers. Never point integration tests at production. Verify real Groq and search-provider configuration after deployment, and confirm current official facts with an authorised source.
