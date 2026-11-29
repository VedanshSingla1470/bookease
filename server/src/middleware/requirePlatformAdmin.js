
export const requirePlatformAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  if (req.user.platformRole !== "PLATFORM_ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Platform administrator access required.",
    });
  }

  next();
};
