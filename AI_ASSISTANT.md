# Ilé-Ifẹ̀ community guide

## Configuration

In the Vercel project environment, set:

- `MONGODB_URI` (existing Atlas database).
- `GROQ_API_KEY` (server-only Groq API key).
- `GROQ_MODEL=openai/gpt-oss-20b` (default).

Redeploy after environment changes. No OpenAI API key, Cloudinary, embedding provider, vector database or subscription module is required. The model identifier includes a publisher name; all AI calls are made to Groq. Approved public search remains available if Groq cannot respond.

## Use the assistant

Open `/hub/assistant`. Start with “What is the history of Ilé-Ifẹ̀?” or “What is the significance of the Olojo Festival?” If approved records support the answer, the guide cites those records. Otherwise, it provides clearly labelled general Groq knowledge when appropriate. Search normalizes Yoruba diacritics, matches keywords and typos, and uses Groq semantic query expansion on weak matches; this is not an embedding/vector index.

Ask follow-ups in the same page. The four most recent exchanges are transmitted as context; they are not trusted evidence. New conversation clears the client-side history. Do not enter private or sensitive information.

Current or official questions (e.g. palace notices, festival dates, fees, availability, contacts) use the same approved-record search first. Groq evaluates whether the records actually establish the requested fact and cites them only when supported. If there is no adequate evidence, the guide asks Groq for general knowledge or known background, including last-known information with appropriate uncertainty. Even if the exact detail cannot be established, Groq can provide useful context and verification guidance. These answers are labelled **General Groq knowledge — not community-verified**, have no community citations, and are not a live official lookup. The guide must not invent current announcements, schedules, contact details, or prices. Confirm current official facts with an authorised source.

## Knowledge sources

The assistant searches approved public `hub_records`. Private record types, pending/archived content, members-only and restricted heritage records, and unclassified access levels on restricted record types are excluded. Public details are allowlisted by record type. Approved record links open the corresponding community module. Bundled/demo website content and unreviewed website editor entries are not automatically treated as verified facts. Use the community hub moderation workflow to publish reviewed records.

## Administration

Sign in as SUPER_ADMIN, PALACE_ADMIN or UNION_OFFICER, open `/admin`, and choose **AI assistant diagnostics** (`/admin/ai`). Use **Test Groq connection** to verify the key, model and valid response independently of the knowledge base. The dashboard shows the approved source count by type, answer outcomes, provider attempts, token usage, latency and recent sanitized errors for seven days. The two MongoDB metrics collections expire individual records after 30 days. Questions, answers, user identifiers, raw provider errors and secrets are not logged by the assistant. Provider usage data is not billing data.

Public requests share 60/hour; signed-in users get 30/hour per account. The global assistant cap is 300 requests/hour. One request may use multiple Groq calls (search expansion and answers). Connection tests are separately rate-limited.

## Verification

`npm run test:ai` runs isolated tests with mock Groq and MongoDB behavior. `npm run test:integration` additionally tests the running Next application and actual MongoDB queries, and requires a disposable local MongoDB replica set, the production build and mock providers. Never point integration tests at the live database.

Production health checks must be performed after the deployment using the administrator's connection test and representative questions. No test key is included in production configuration.
