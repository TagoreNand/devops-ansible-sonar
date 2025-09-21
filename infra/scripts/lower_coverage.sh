#!/usr/bin/env bash
# This script intentionally breaks backend tests to lower coverage.
sed -i "s/expect(Array.isArray(res.body.data)).toBe(true)/expect(false).toBe(true)/" backend/routes/sample.test.js
echo "Modified backend test to lower coverage. Commit and push to trigger CI."
