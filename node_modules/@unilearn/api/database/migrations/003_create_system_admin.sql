INSERT INTO roles (name) VALUES ('Admin')
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (email, password_hash, display_name, status)
VALUES (
  'admin@unilearn.edu',
  '$2b$12$ag/oSRvsT/1VRH6mu48OOeqUfA42IPfJoa07Jq6qQhA0FTcWDJoKW',
  'System Administrator',
  'ACTIVE'
)
ON CONFLICT (email) DO UPDATE
SET password_hash = EXCLUDED.password_hash,
    display_name = EXCLUDED.display_name,
    status = 'ACTIVE',
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
CROSS JOIN roles r
WHERE u.email = 'admin@unilearn.edu' AND r.name = 'Admin'
ON CONFLICT (user_id, role_id) DO NOTHING;
