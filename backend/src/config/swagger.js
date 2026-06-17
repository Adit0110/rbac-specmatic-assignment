const swaggerJSDoc = require("swagger-jsdoc");

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Blog Management API",
      version: "1.0.0",
      description: "API documentation for Blog Management System",
    },
    servers: [
      {
        url: "http://localhost:5000",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },

  // 🔥 VERY IMPORTANT — correct path
  apis: ["./src/routes/*.js"],
};

module.exports = swaggerJSDoc(swaggerOptions);
