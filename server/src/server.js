import "dotenv/config";

import app from "./app.js";

import prisma, { connectDatabase } from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectDatabase();

    const server = app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("Sweety API started successfully.");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log("-----------------------------------");
    });

    server.on("error", async (error) => {
      console.error("Server error:", error.message);

      await prisma.$disconnect();

      process.exit(1);
    });

    const shutdown = () => {
      console.log("Shutting down server...");

      server.close(async () => {
        await prisma.$disconnect();

        console.log("Database disconnected.");

        process.exit(0);
      });
    };

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error("Server startup failed:", error.message);

    await prisma.$disconnect();

    process.exit(1);
  }
};

startServer();
