const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return res.status(400).json({
        success: false,
        message: errors[0].message,
        errors,
      });
    }

    // Store validated data
    req.validated = req.validated || {};

    req.validated[source] = result.data;

    // Maintain compatibility with authentication controllers
    if (source === "body") {
      req.body = result.data;
    }

    next();
  };
};

export default validate;
