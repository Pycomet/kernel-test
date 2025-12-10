## Kernel Take Home Test - Prepared By Alfred 

This project implements a simple natural-language interface for querying structured company data (employees, departments, locations, and job postings). User questions are interpreted using GPT-4o-mini, translated into SQL, executed against DuckDB, and returned as structured responses.

---

## Tech Stack

- TypeScript – Type-safe implementation and clearer structure  
- Express – Lightweight HTTP server and routing  
- DuckDB – In-memory analytical database for fast querying over CSVs  
- OpenAI GPT-4o-mini – Natural-language-to-SQL translation and response generation  

---

## System Overview

### Query Flow

1. User sends a natural-language question to `/query`  
2. GPT-4o-mini converts the question into an SQL query based on the dataset schema  
3. DuckDB executes the SQL against pre-loaded CSV data  
4. GPT-4o-mini summarizes the SQL results into a user-friendly answer  
5. API returns a structured JSON response  

This design demonstrates LLM-powered interpretation over structured data with minimal infrastructure.

---

## Architecture

### Startup Phase
- All CSV files in the `/data` directory are loaded into DuckDB using a wildcard path.
- DuckDB automatically infers schemas and materializes tables in memory.
- Basic sanitization is applied (e.g., converting large numeric strings to numbers).

### Query Execution
- The incoming natural-language question is paired with table schema context.
- GPT-4o-mini generates SQL bounded by prompt constraints.
- DuckDB runs the SQL and outputs rows.
- A second LLM call converts the result into clean, human-readable text.

---

## Quick Start

```bash
npm install
export OPENAI_API_KEY=your-key-here
npm run dev
```

```bash
curl -X POST http://localhost:3000/query \
    -H "Content-Type: application/json" \
    -d '{"question": "How many employees are there?"}'

# Returns: { "answer": "There are 4,355 employees." }
```

---

Below is an explanation of the approach, alternatives considered, and why this architecture was chosen.

## My Reasoning Behind This Code

The problem involves a small, structured dataset provided in CSV format. The simplest and most effective approach was to:

- Load CSVs directly into an analytical engine
- Use prompt-guided SQL generation
- Allow the LLM to interpret results for final output

DuckDB was an ideal fit because:

- It loads CSVs extremely fast
- It supports full SQL without external services
- It eliminates overhead (no Docker, no migrations, no schema setup unless needed)
- It was also an opportunity to try out something new

LLM-generated SQL keeps the system flexible without implementing custom parsing logic.
This architecture remains easy to test, reason about, and extend.

---

## Limitations and Possible Improvements

1. Schema Inference

- Relying on DuckDB to infer schemas is convenient but may fail when dealing with messy or evolving datasets. Defining explicit schemas would increase resilience.

2. LLM-Generated SQL

Automatically generated SQL can be brittle. Improvements include:
- Providing more canonical question-to-SQL examples
- Validating SQL prior to execution
- Using a restricted SQL grammar or function calling

3. Limited Query Variety

- The current prompt is optimized because we directly pass all the schema at once as context. Increasing prompt examples or adding an intent classification step would expand capabilities.

---

## Answer To Bonus Questions On Scaling & Future Work

- Data at scale: Move from CSVs to a persistent DB (Postgres or DuckDB on disk), add indexing, and pre-compute common aggregates for fast queries.
- Handling more question types: Introduce an intent-classifier layer and use a mix of SQL templates + RAG for open-ended or unforeseen question patterns.
- LLM & performance improvements: Validate or constrain LLM-generated SQL, cache repeated queries, and use smaller models for routing while reserving GPT-4o-mini for summarization only.


## Use of AI Tools On This Project

- ChatGPT was used for research, reasoning, and exploring alternative approaches.
- Cursor was used to help generate and refine automated test cases.

---


## Time to complete

Time to complete: <2 hours
Code size: <130 lines
Tests: Basic automated tests included for required question types