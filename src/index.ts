import "dotenv/config";
import express, { Request, Response } from "express";
import * as duckdb from "duckdb";
import OpenAI from "openai";
import fs from "fs";
import path from "path";

const MODEL = "gpt-4o-mini";
const DATA_DIR = path.join(__dirname, "../data");
const PORT = 3000;

const app = express();
app.use(express.json());

const db = new duckdb.Database(":memory:");
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type Row = Record<string, unknown>;

// Load CSV files into the database
async function loadCsvFiles(): Promise<string[]> {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
    return [];
  }

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".csv"));

  await Promise.all(
    files.map((file) => {
      const tableName = file.replace(".csv", "");
      const filePath = path.join(DATA_DIR, file);
      return runQuery(`CREATE TABLE ${tableName} AS SELECT * FROM read_csv_auto('${filePath}')`);
    })
  );

  return files.map((f) => f.replace(".csv", ""));
}

// Get the schema of the database
async function getSchema(): Promise<string> {
  const rows = await runQuery(
    "SELECT table_name, column_name, data_type FROM information_schema.columns"
  );
  return JSON.stringify(rows, null, 2);
}

// Sanitize the row data - Needed to convert bigint to number
function sanitizeRow(row: Row): Row {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      typeof value === "bigint" ? Number(value) : value,
    ])
  );
}

// Run a query and return the result
function runQuery(sql: string): Promise<Row[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) reject(err);
      else resolve((rows as Row[]).map(sanitizeRow));
    });
  });
}

async function chat(system: string, user: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  return response.choices[0].message.content?.trim() ?? "";
}

// Convert a question to a SQL query
function questionToSql(question: string, schema: string): Promise<string> {
  const systemPrompt = `You are a SQL generator. Given a schema and a question, return ONLY the SQL query. No explanation, no markdown.

Schema:
${schema}`;
  return chat(systemPrompt, question);
}

// Convert the data to an answer
function dataToAnswer(question: string, data: Row[]): Promise<string> {
  const systemPrompt =
    "You are a helpful assistant. Given a question and query results, provide a clear natural language answer. Be concise and direct.";
  return chat(systemPrompt, `Question: ${question}\n\nData: ${JSON.stringify(data)}`);
}

app.post("/query", async (req: Request, res: Response) => {
  const { question } = req.body;

  if (!question) {
    res.status(400).json({ error: "Missing question" });
    return;
  }

  try {
    const schema = await getSchema();
    const sql = await questionToSql(question, schema);
    const data = await runQuery(sql);
    const answer = await dataToAnswer(question, data);
    res.json({ answer });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});


// Inject data into the database and start the server
if (require.main === module) {
  loadCsvFiles().then((tables) => {
    console.log("Loaded tables:", tables);
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  });
}

export { app, loadCsvFiles };
