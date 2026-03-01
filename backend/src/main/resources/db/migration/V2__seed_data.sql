-- ============================================================
-- V2 - Dados Iniciais (Seed)
-- Login: admin@gestao.com / admin123
-- ============================================================

INSERT INTO users (id, name, email, password, role, active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'Administrador',
    'admin@gestao.com',
    '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
    'ADMIN',
    true,
    NOW(),
    NOW()
);
-- Nota: hash BCrypt do password "password" (altere na primeira utilização)
