import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/prisma";

describe("Application Tracker API", () => {
  const testUser = { email: `tracker-${Date.now()}@example.com`, password: "SuperSecret123", name: "Tracker Test" };
  let accessToken: string;
  let applicationId: string;

  beforeAll(async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    accessToken = res.body.accessToken;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } });
    await prisma.$disconnect();
  });

  it("creates an application in the APPLIED stage", async () => {
    const res = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ companyName: "Acme Corp", roleTitle: "SWE Intern" });
    expect(res.status).toBe(201);
    expect(res.body.stage).toBe("APPLIED");
    applicationId = res.body.id;
  });

  it("moves an application to the INTERVIEW stage", async () => {
    const res = await request(app)
      .patch(`/api/applications/${applicationId}/stage`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ stage: "INTERVIEW" });
    expect(res.status).toBe(200);
    expect(res.body.stage).toBe("INTERVIEW");
  });

  it("returns the kanban board grouped by stage", async () => {
    const res = await request(app).get("/api/applications/board").set("Authorization", `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.INTERVIEW.length).toBeGreaterThanOrEqual(1);
  });
});
