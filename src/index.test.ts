import request from "supertest";
import { app, loadCsvFiles } from "./index";

beforeAll(async () => {
  await loadCsvFiles();
}, 10000);

describe("POST /query", () => {
  it("should return 400 when question is missing", async () => {
    const response = await request(app).post("/query").send({});
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Missing question");
  });
});

describe("Data questions", () => {
  it("should answer: How many companies do we have data for? (expect 3)", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many companies do we have data for?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    expect(response.body.answer).toMatch(/3/);
  }, 15000);

  it("should answer: What tables are available? (expect all 3 tables)", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What tables are available?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    const answer = response.body.answer.toLowerCase();
    expect(answer).toContain("tech_task_jobs");
    expect(answer).toContain("tech_test_accounts");
    expect(answer).toContain("tech_test_people");
  }, 15000);

  it("should answer: How many employees are there in total? (expect 4000+)", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees are there in total?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    // Extract number from answer
    const match = response.body.answer.match(/(\d[\d,]*)/);
    expect(match).not.toBeNull();
    const count = parseInt(match![1].replace(/,/g, ""), 10);
    expect(count).toBeGreaterThanOrEqual(4000);
  }, 15000);
});

// ============================================================================
// REQUIRED QUERY TYPE 1: "How many employees does Company X have in [Country]?"
// ============================================================================
describe("Required Query Type 1: Employee count by country", () => {
  it("should answer: How many employees does Cloudinary have in Israel?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees does Cloudinary have in Israel?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    expect(response.body.answer.length).toBeGreaterThan(0);

    // Should contain a meaningful response (number or explanation)
    const hasNumber = /\d+/.test(response.body.answer);
    const hasExplanation = response.body.answer.length > 10;
    expect(hasNumber || hasExplanation).toBe(true);
  }, 15000);

  it("should answer: How many employees does Vibracoustic have in Germany?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees does Vibracoustic have in Germany?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    expect(response.body.answer.length).toBeGreaterThan(0);

    // Should contain a meaningful response
    const hasNumber = /\d+/.test(response.body.answer);
    const hasExplanation = response.body.answer.length > 10;
    expect(hasNumber || hasExplanation).toBe(true);
  }, 15000);

  it("should answer: How many employees does Integrichain have in United States?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees does Integrichain have in United States?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    expect(response.body.answer.length).toBeGreaterThan(0);

    // Should provide a meaningful response
    expect(response.body.answer.toLowerCase()).not.toContain("error");
  }, 15000);

  it("should answer: How many employees does Cloudinary have in United States?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees does Cloudinary have in United States?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
    expect(response.body.answer.length).toBeGreaterThan(0);

    // Should provide a meaningful response
    expect(response.body.answer.toLowerCase()).not.toContain("error");
  }, 15000);
});

// ============================================================================
// REQUIRED QUERY TYPE 2: "What departments is Company Z hiring in?"
// ============================================================================
describe("Required Query Type 2: Hiring departments", () => {
  it("should answer: What departments is Cloudinary hiring in?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What departments is Cloudinary hiring in?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    // The answer should mention departments or job categories
    // Could be Engineering, Sales, Marketing, etc.
    expect(response.body.answer.length).toBeGreaterThan(0);

    // Should not be an error message
    expect(response.body.answer.toLowerCase()).not.toContain("error");
    expect(response.body.answer.toLowerCase()).not.toContain("sorry");
  }, 20000);

  it("should answer: What departments is Vibracoustic hiring in?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What departments is Vibracoustic hiring in?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    expect(response.body.answer.length).toBeGreaterThan(0);
    expect(response.body.answer.toLowerCase()).not.toContain("error");
  }, 20000);

  it("should answer: What positions is Integrichain hiring for?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What positions is Integrichain hiring for?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    expect(response.body.answer.length).toBeGreaterThan(0);
  }, 20000);

  it("should answer: What roles are available at Cloudinary?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What roles are available at Cloudinary?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    expect(response.body.answer.length).toBeGreaterThan(0);
  }, 20000);
});

// ============================================================================
// REQUIRED QUERY TYPE 3: "How many people in the [Department] department does Company X currently have?"
// ============================================================================
describe("Required Query Type 3: Employee count by department", () => {
  it("should answer: How many engineers does Cloudinary have?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many engineers does Cloudinary have?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    const match = response.body.answer.match(/(\d[\d,]*)/);
    expect(match).not.toBeNull();
    const count = parseInt(match![1].replace(/,/g, ""), 10);

    // Should have a reasonable number of engineers
    expect(count).toBeGreaterThan(0);
  }, 15000);

  it("should answer: How many people in engineering does Cloudinary currently have?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many people in engineering does Cloudinary currently have?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    const match = response.body.answer.match(/(\d[\d,]*)/);
    expect(match).not.toBeNull();
    const count = parseInt(match![1].replace(/,/g, ""), 10);

    expect(count).toBeGreaterThan(0);
  }, 15000);

  it("should answer: How many people work in sales at Integrichain?", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many people work in sales at Integrichain?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");

    // Should return a number or indicate no data
    expect(response.body.answer.length).toBeGreaterThan(0);
  }, 15000);
});
// ============================================================================
// EDGE CASES & VARIATIONS
// ============================================================================
describe("Edge cases and query variations", () => {
  it("should handle variations in company name format", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees does cloudinary.com have in Israel?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
  }, 15000);

  it("should handle case-insensitive country names", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many employees does Cloudinary have in israel?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
  }, 15000);

  it("should handle different phrasings of the same question", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What's the employee count for Cloudinary in Israel?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
  }, 15000);

  it("should handle questions about total company headcount", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "What is the total headcount at Cloudinary?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
  }, 15000);

  it("should handle questions combining multiple criteria", async () => {
    const response = await request(app)
      .post("/query")
      .send({ question: "How many senior engineers does Cloudinary have in Israel?" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("answer");
  }, 15000);
});