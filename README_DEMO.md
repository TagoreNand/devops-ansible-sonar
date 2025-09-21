# Demo / Deliverables - How to exercise the pipeline

1. **Local test (quick)**
   - Start MongoDB locally (or use Docker).
   - From `backend/`:
     - `npm install`
     - `npm test`
   - From `frontend/`:
     - `npm install`
     - `npm run test`

2. **Lower coverage to trip gate**
   - In `backend/` edit `routes/sample.test.js` and comment out assertions to reduce coverage below the threshold.
   - Push to repository → CI runs → Sonar step should fail gate (placeholder requires Sonar server config).

3. **Fix tests**
   - Restore tests, push again → CI continues -> build artifacts created -> SBOM generated via `infra/sbom/generate-sbom.sh` -> artifact signing via `infra/sign-artifact.sh`.

4. **Ansible rollout**
   - Use `infra/ansible/` roles to deploy app to hardened VMs (playbooks use idempotent tasks).
   - Use Ansible Vault for secrets; sample variable file location: `infra/ansible/group_vars/vault.yml` (encrypted).

5. **Scheduled drift checks**
   - The `infra/ansible/drift_check.yml` playbook demonstrates scheduled drift remediation/checking.

Notes:
- You must configure SonarQube server URL and token in CI (environment variables).
- Packer template is a placeholder to build golden images in Azure; add Azure credentials and builders.
- GPG signing script is a template — import your GPG key into CI for `gpg --sign`.
