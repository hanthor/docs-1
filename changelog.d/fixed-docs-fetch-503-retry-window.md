- A docs build now keeps retrying a transient fetch error for about 15 seconds
  instead of about 4, so a busy raw.githubusercontent.com is less likely to
  fail it.
