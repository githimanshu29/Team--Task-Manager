// This file is not used. All routes use protect.js instead.
// protect.js does a DB lookup to validate the user still exists,
// which is the correct approach for this application.
// If you ever need a lightweight stateless verify (no DB hit), this pattern applies,
// but the env variable must be JWT_ACCESS_SECRET, not JWT_SECRET.
