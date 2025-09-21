Ansible roles skeleton.

- Use `ansible-vault` to encrypt secrets:
  ansible-vault create infra/ansible/group_vars/vault.yml

- Roles:
  - hardening: OS hardening tasks (idempotent)
  - app: deploy application (pull artifact, install, configure systemd)
  - db: create DB user, create DB, backups

The playbooks reference `group_vars/vault.yml` for secrets (example variables present as placeholders).
