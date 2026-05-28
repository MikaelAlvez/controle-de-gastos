CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  nome VARCHAR(100) NOT NULL,
  cor VARCHAR(7) DEFAULT '#6366f1',
  icone VARCHAR(50) DEFAULT 'tag',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gastos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  categoria_id UUID REFERENCES categorias(id) ON DELETE SET NULL,
  descricao VARCHAR(255) NOT NULL,
  valor NUMERIC(10, 2) NOT NULL,
  tipo VARCHAR(10) CHECK (tipo IN ('entrada', 'saida')) DEFAULT 'saida',
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION criar_categorias_padrao()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO categorias (user_id, nome, cor, icone) VALUES
    (NEW.id, 'Alimentação',   '#f59e0b', 'utensils'),
    (NEW.id, 'Transporte',    '#3b82f6', 'car'),
    (NEW.id, 'Saúde',         '#10b981', 'heart'),
    (NEW.id, 'Lazer',         '#8b5cf6', 'gamepad-2'),
    (NEW.id, 'Moradia',       '#ef4444', 'home'),
    (NEW.id, 'Outros',        '#6b7280', 'more-horizontal');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS after_user_insert ON users;

CREATE TRIGGER after_user_insert
  AFTER INSERT ON users
  FOR EACH ROW EXECUTE FUNCTION criar_categorias_padrao();
