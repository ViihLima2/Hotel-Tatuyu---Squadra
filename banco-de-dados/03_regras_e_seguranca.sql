-- =====================================================================
-- HOTEL TATUYU · Manaus  |  Oracle
-- Arquivo 3 de 3: REGRAS, VIEWS (consultas prontas) e SEGURANÇA
-- Execute DEPOIS do 02_dados_iniciais.sql, no usuário dono das tabelas.
-- (Criar ROLES exige o privilégio CREATE ROLE; se faltar, peça ao DBA.)
--
-- COMO O HÓSPEDE FICA SEM ACESSO À ÁREA DA EQUIPE
--   * O hóspede NUNCA recebe permissão nas tabelas. Só enxerga VIEWS que já
--     filtram pelos dados dele (V_H_*) e o catálogo público (quartos, cardápio...).
--   * As tabelas da equipe (RH, financeiro, chamados, compras, auditoria,
--     usuários...) não têm NENHUMA permissão para o papel de hóspede.
--   * A senha (senha_hash) nunca aparece em view nenhuma para hóspede/equipe.
-- =====================================================================

SET DEFINE OFF;

-- =====================================================================
-- 1. REGRA: não permitir duas reservas ativas no mesmo quarto e período
--    (trigger "composto" evita o erro de tabela em mutação)
-- =====================================================================
CREATE OR REPLACE TRIGGER trg_reservas_conflito
FOR INSERT OR UPDATE OF quarto_id, data_entrada, data_saida, status ON reservas
COMPOUND TRIGGER
  TYPE t_ids IS TABLE OF reservas.id%TYPE INDEX BY PLS_INTEGER;
  g_ids t_ids;

  AFTER EACH ROW IS
  BEGIN
    IF :NEW.quarto_id IS NOT NULL AND :NEW.status IN ('confirmada','hospedado') THEN
      g_ids(g_ids.COUNT + 1) := :NEW.id;
    END IF;
  END AFTER EACH ROW;

  AFTER STATEMENT IS
    v_n NUMBER;
  BEGIN
    FOR i IN 1 .. g_ids.COUNT LOOP
      SELECT COUNT(*) INTO v_n
        FROM reservas a
        JOIN reservas b
          ON b.quarto_id = a.quarto_id
         AND b.id <> a.id
         AND b.status IN ('confirmada','hospedado')
         AND a.data_entrada < b.data_saida
         AND b.data_entrada < a.data_saida
       WHERE a.id = g_ids(i);
      IF v_n > 0 THEN
        g_ids.DELETE;
        RAISE_APPLICATION_ERROR(-20001, 'Este quarto já está reservado nesse período.');
      END IF;
    END LOOP;
    g_ids.DELETE;
  END AFTER STATEMENT;
END trg_reservas_conflito;
/

-- =====================================================================
-- 2. VIEWS PARA A EQUIPE (consultas prontas, também úteis para conversar em SQL)
-- =====================================================================

-- Usuários SEM a senha
CREATE OR REPLACE VIEW v_usuarios_equipe AS
SELECT id, nome, email, cpf, telefone, papel, setor, pontos,
       aguardando_aprovacao, aguardando_setor, criado_em, ultimo_login
  FROM usuarios;

-- Reserva completa: hóspede, quarto e tipo
CREATE OR REPLACE VIEW v_reservas_completas AS
SELECT r.id, r.codigo, r.status, r.hospede_nome, r.hospede_email,
       q.numero AS quarto, t.nome AS tipo_quarto,
       r.data_entrada, r.data_saida, r.noites, r.adultos, r.criancas,
       r.valor_bruto, r.desconto, r.total, r.forma_pagamento, r.origem,
       r.pago, r.quitada, r.checkin_real, r.checkout_real
  FROM reservas r
  JOIN tipos_quarto t ON t.id = r.tipo_id
  LEFT JOIN quartos q ON q.id = r.quarto_id;

-- Versão para a equipe operacional: sem valores financeiros
CREATE OR REPLACE VIEW v_reservas_operacao AS
SELECT r.id, r.codigo, r.status, r.hospede_nome, q.numero AS quarto,
       r.data_entrada, r.data_saida, r.adultos, r.criancas
  FROM reservas r
  LEFT JOIN quartos q ON q.id = r.quarto_id;

-- Painel dos quartos (status + hóspede atual)
CREATE OR REPLACE VIEW v_quartos_painel AS
SELECT q.numero, q.andar, t.nome AS tipo, q.status,
       r.hospede_nome AS hospede_atual, r.data_saida AS saida_prevista
  FROM quartos q
  JOIN tipos_quarto t ON t.id = q.tipo_id
  LEFT JOIN reservas r ON r.quarto_id = q.id AND r.status = 'hospedado';

-- Conta do hóspede: diária + consumo
CREATE OR REPLACE VIEW v_conta_hospede AS
SELECT r.id AS reserva_id, r.codigo, r.hospede_nome, r.total AS hospedagem,
       NVL(SUM(c.valor), 0) AS consumo,
       r.total + NVL(SUM(c.valor), 0) AS total_geral
  FROM reservas r
  LEFT JOIN cobrancas c ON c.reserva_id = r.id
 GROUP BY r.id, r.codigo, r.hospede_nome, r.total;

-- Caixa por mês
CREATE OR REPLACE VIEW v_caixa_mensal AS
SELECT TO_CHAR(ocorrida_em, 'YYYY-MM') AS mes,
       SUM(CASE WHEN tipo = 'in'  THEN valor ELSE 0 END) AS entradas,
       SUM(CASE WHEN tipo = 'out' THEN valor ELSE 0 END) AS saidas,
       SUM(CASE WHEN tipo = 'in'  THEN valor ELSE -valor END) AS saldo
  FROM transacoes
 GROUP BY TO_CHAR(ocorrida_em, 'YYYY-MM');

-- =====================================================================
-- 3. VIEWS PARA O HÓSPEDE (cada um vê só o que é dele)
--    O backend identifica o hóspede logado em cada conexão:
--      Node (oracledb):  connection.clientId = usuario.id;
--      SQL/PLSQL:        DBMS_SESSION.SET_IDENTIFIER(:usuario_id);
-- =====================================================================

CREATE OR REPLACE VIEW v_h_perfil AS
SELECT id, nome, email, cpf, telefone, pontos
  FROM usuarios
 WHERE id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER') AND papel = 'hospede';

CREATE OR REPLACE VIEW v_h_reservas AS
SELECT r.id, r.codigo, r.status, q.numero AS quarto, r.tipo_id,
       r.data_entrada, r.data_saida, r.noites, r.adultos, r.criancas,
       r.valor_bruto, r.desconto, r.total, r.forma_pagamento, r.pago, r.criado_em
  FROM reservas r
  LEFT JOIN quartos q ON q.id = r.quarto_id
 WHERE r.hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER');

CREATE OR REPLACE VIEW v_h_cobrancas AS
SELECT c.id, c.reserva_id, c.categoria, c.descricao, c.valor, c.criado_em
  FROM cobrancas c
 WHERE c.reserva_id IN (SELECT id FROM reservas
                         WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'));

CREATE OR REPLACE VIEW v_h_pontos AS
SELECT id, pontos, descricao, categoria, criado_em
  FROM pontos_mov
 WHERE usuario_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER');

CREATE OR REPLACE VIEW v_h_passeios_reservados AS
SELECT id, passeio_id, nome_passeio, reserva_id, data_passeio, horario, pessoas, total, status
  FROM reservas_passeio
 WHERE reserva_id IN (SELECT id FROM reservas
                       WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'));

-- Configurações públicas (sem a senha da equipe)
CREATE OR REPLACE VIEW v_h_config AS
SELECT nome, endereco, cidade, wifi, horario_checkin, horario_checkout,
       politica_cancelamento, desconto_pix
  FROM configuracoes;

-- Views em que o hóspede também pode GRAVAR (só para si mesmo)
CREATE OR REPLACE VIEW v_h_pedidos AS
SELECT id, numero, reserva_id, hospede_id, hospede_nome, quarto_numero, status,
       observacao, total, criado_em, entregue_em
  FROM pedidos
 WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER')
  WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_h_itens_pedido AS
SELECT id, pedido_id, cardapio_id, nome_item, preco, quantidade
  FROM itens_pedido
 WHERE pedido_id IN (SELECT id FROM pedidos
                      WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'))
  WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_h_avaliacoes AS
SELECT id, hospede_id, hospede_nome, reserva_id, quarto_numero, tipo_id,
       nota_limpeza, nota_atendimento, nota_gastronomia, nota_lazer, nota_custo,
       comentario, privada, criado_em, resposta, resposta_em
  FROM avaliacoes
 WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER')
  WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_h_agendamentos AS
SELECT id, tipo, servico, preco, data_ag, horario, pessoas, observacao,
       hospede_id, hospede_nome, reserva_id, quarto_numero, status, criado_em
  FROM agendamentos
 WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER')
  WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_h_chamados AS
SELECT id, tipo, quarto_numero, hospede_id, hospede_nome, reserva_id, origem,
       prioridade, status, resumo, criado_em
  FROM chamados
 WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER')
  WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_h_conversas AS
SELECT id, hospede_id, hospede_nome, quarto_numero, nao_lida_hospede, nao_lida_equipe, atualizado_em
  FROM conversas
 WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER')
  WITH CHECK OPTION;

CREATE OR REPLACE VIEW v_h_mensagens AS
SELECT id, conversa_id, remetente, nome, texto, enviada_em
  FROM mensagens
 WHERE conversa_id IN (SELECT id FROM conversas
                        WHERE hospede_id = SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'))
  WITH CHECK OPTION;

-- O hóspede cria a própria reserva por este procedimento (não precisa de acesso à tabela)
CREATE OR REPLACE PROCEDURE sp_hospede_reservar(
  p_id          IN VARCHAR2,
  p_codigo      IN VARCHAR2,
  p_quarto_id   IN VARCHAR2,
  p_tipo_id     IN VARCHAR2,
  p_entrada     IN DATE,
  p_saida       IN DATE,
  p_adultos     IN NUMBER,
  p_criancas    IN NUMBER,
  p_valor_bruto IN NUMBER,
  p_desconto    IN NUMBER,
  p_total       IN NUMBER,
  p_forma       IN VARCHAR2,
  p_cupom       IN VARCHAR2 DEFAULT NULL
) AS
  v_uid   usuarios.id%TYPE    := SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER');
  v_nome  usuarios.nome%TYPE;
  v_email usuarios.email%TYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE_APPLICATION_ERROR(-20010, 'Hóspede não identificado.');
  END IF;
  BEGIN
    SELECT nome, email INTO v_nome, v_email
      FROM usuarios WHERE id = v_uid AND papel = 'hospede';
  EXCEPTION WHEN NO_DATA_FOUND THEN
    RAISE_APPLICATION_ERROR(-20011, 'Somente hóspedes podem reservar por aqui.');
  END;

  INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id,
                        data_entrada, data_saida, noites, adultos, criancas,
                        valor_bruto, desconto, total, forma_pagamento, origem, status, cupom_codigo)
  VALUES (p_id, p_codigo, v_uid, v_nome, v_email, p_quarto_id, p_tipo_id,
          p_entrada, p_saida, p_saida - p_entrada, p_adultos, p_criancas,
          p_valor_bruto, p_desconto, p_total, p_forma, 'app', 'confirmada', p_cupom);
END sp_hospede_reservar;
/

-- =====================================================================
-- 4. PAPÉIS (ROLES) E PERMISSÕES
--    TATUYU_HOSPEDE     -> site do hóspede
--    TATUYU_OPERACIONAL -> governança, manutenção, cozinha, concierge
--    TATUYU_ADMIN       -> recepção e gerente
--    TATUYU_RH          -> recursos humanos
--    TATUYU_FINANCEIRO  -> financeiro / fiscal
--    TATUYU_GESTAO      -> super admin (tudo)
-- =====================================================================
DECLARE
  PROCEDURE criar_role(p VARCHAR2) IS
  BEGIN
    EXECUTE IMMEDIATE 'CREATE ROLE ' || p;
  EXCEPTION WHEN OTHERS THEN
    IF SQLCODE != -1921 THEN RAISE; END IF;   -- -1921 = role já existe
  END;

  PROCEDURE conceder(p_priv VARCHAR2, p_objs SYS.ODCIVARCHAR2LIST, p_role VARCHAR2) IS
  BEGIN
    FOR i IN 1 .. p_objs.COUNT LOOP
      EXECUTE IMMEDIATE 'GRANT ' || p_priv || ' ON ' || p_objs(i) || ' TO ' || p_role;
    END LOOP;
  END;
BEGIN
  criar_role('TATUYU_HOSPEDE');
  criar_role('TATUYU_OPERACIONAL');
  criar_role('TATUYU_ADMIN');
  criar_role('TATUYU_RH');
  criar_role('TATUYU_FINANCEIRO');
  criar_role('TATUYU_GESTAO');

  -- ---------- HÓSPEDE: catálogo público (somente leitura) ----------
  conceder('SELECT', SYS.ODCIVARCHAR2LIST(
    'tipos_quarto','tipo_quarto_comodidades','tipo_quarto_tags','tipo_quarto_fotos',
    'tarifas','temporadas','cardapio','passeios','pacotes','pacote_origens',
    'pacote_inclui','pacote_roteiro','promocoes','atracoes','antecedencia_faixas','taxas'),
    'TATUYU_HOSPEDE');
  -- ---------- HÓSPEDE: só os dados dele (views) ----------
  conceder('SELECT', SYS.ODCIVARCHAR2LIST(
    'v_h_perfil','v_h_reservas','v_h_cobrancas','v_h_pontos','v_h_passeios_reservados','v_h_config'),
    'TATUYU_HOSPEDE');
  conceder('SELECT, INSERT, UPDATE', SYS.ODCIVARCHAR2LIST(
    'v_h_pedidos','v_h_itens_pedido','v_h_avaliacoes','v_h_agendamentos',
    'v_h_chamados','v_h_conversas','v_h_mensagens'),
    'TATUYU_HOSPEDE');

  EXECUTE IMMEDIATE 'GRANT EXECUTE ON sp_hospede_reservar TO TATUYU_HOSPEDE';

  -- ---------- EQUIPE OPERACIONAL ----------
  conceder('SELECT', SYS.ODCIVARCHAR2LIST(
    'v_reservas_operacao','v_quartos_painel','tipos_quarto','cardapio','setores','departamentos',
    'itens_pedido','agendamentos','agendamento_kids','agendamento_kids_dias'),
    'TATUYU_OPERACIONAL');
  conceder('SELECT, INSERT, UPDATE', SYS.ODCIVARCHAR2LIST(
    'quartos','quarto_checklist','chamados','concierge','achados_perdidos',
    'preventivas','areas_status','pedidos','conversas','mensagens'),
    'TATUYU_OPERACIONAL');
  conceder('INSERT', SYS.ODCIVARCHAR2LIST('auditoria'), 'TATUYU_OPERACIONAL');

  -- ---------- ADMIN (recepção / gerente) ----------
  conceder('SELECT', SYS.ODCIVARCHAR2LIST(
    'v_reservas_completas','v_quartos_painel','v_conta_hospede','v_usuarios_equipe',
    'tipos_quarto','tarifas','temporadas','setores','departamentos','taxas'),
    'TATUYU_ADMIN');
  conceder('SELECT, INSERT, UPDATE', SYS.ODCIVARCHAR2LIST(
    'reservas','checkin_online','acompanhantes','cobrancas','pedidos','itens_pedido',
    'cardapio','quartos','quarto_checklist','chamados','concierge','achados_perdidos',
    'preventivas','areas_status','conversas','mensagens','avaliacoes','aval_hospedes',
    'passeios','reservas_passeio','agendamentos','agendamento_kids','agendamento_kids_dias',
    'pontos_mov','cupons','promocoes','pacotes','pacote_origens','pacote_inclui',
    'pacote_roteiro','gatilhos','gatilhos_log'),
    'TATUYU_ADMIN');
  conceder('INSERT', SYS.ODCIVARCHAR2LIST('auditoria'), 'TATUYU_ADMIN');

  -- ---------- RH ----------
  conceder('SELECT', SYS.ODCIVARCHAR2LIST('v_usuarios_equipe','setores','departamentos'), 'TATUYU_RH');
  conceder('SELECT, INSERT, UPDATE, DELETE', SYS.ODCIVARCHAR2LIST(
    'funcionarios','func_historico','ponto','escalas','escala_dias','ferias','cursos',
    'curso_deptos','treinamentos','vagas','candidatos','gorjetas'),
    'TATUYU_RH');
  conceder('INSERT', SYS.ODCIVARCHAR2LIST('auditoria'), 'TATUYU_RH');

  -- ---------- FINANCEIRO ----------
  conceder('SELECT', SYS.ODCIVARCHAR2LIST(
    'v_reservas_completas','v_conta_hospede','v_caixa_mensal','reservas','cobrancas',
    'pedidos','itens_pedido','funcionarios','tarifas','temporadas','tipos_quarto'),
    'TATUYU_FINANCEIRO');
  conceder('SELECT, INSERT, UPDATE', SYS.ODCIVARCHAR2LIST(
    'transacoes','contas','compras','taxas','taxas_historico','antecedencia_faixas',
    'projecao_temporada','fiscal_perfil','fiscal_documentos','fiscal_creditos',
    'cupons','promocoes','pacotes','pacote_origens','pacote_inclui','pacote_roteiro'),
    'TATUYU_FINANCEIRO');
  conceder('INSERT', SYS.ODCIVARCHAR2LIST('auditoria'), 'TATUYU_FINANCEIRO');

  -- ---------- GESTÃO (super admin): tudo ----------
  FOR t IN (SELECT table_name FROM user_tables) LOOP
    EXECUTE IMMEDIATE 'GRANT SELECT, INSERT, UPDATE, DELETE ON ' || t.table_name || ' TO TATUYU_GESTAO';
  END LOOP;
  FOR v IN (SELECT view_name FROM user_views WHERE view_name NOT LIKE 'V\_H\_%' ESCAPE '\') LOOP
    EXECUTE IMMEDIATE 'GRANT SELECT ON ' || v.view_name || ' TO TATUYU_GESTAO';
  END LOOP;
END;
/

-- =====================================================================
-- 5. CRIAR CONTAS DE CONEXÃO (rode como DBA, se quiser separar por papel)
--    O site conecta com UMA conta de serviço por papel; qual usar é decidido
--    pelo backend conforme o papel do usuário logado (hospede / setor da equipe).
-- =====================================================================
-- CREATE USER app_hospede IDENTIFIED BY "TroqueEstaSenha#1" QUOTA 0 ON USERS;
-- GRANT CREATE SESSION TO app_hospede;
-- GRANT TATUYU_HOSPEDE TO app_hospede;
--
-- CREATE USER app_recepcao IDENTIFIED BY "TroqueEstaSenha#2";
-- GRANT CREATE SESSION TO app_recepcao;
-- GRANT TATUYU_ADMIN TO app_recepcao;
--
-- (Como as roles ficam no dono, depois conceda também:
--  ALTER USER app_hospede DEFAULT ROLE ALL;  e use sinônimos ou prefixo HOTEL_TATUYU.)
--
-- Exemplo para testar a separação:
--   -- conectado como app_hospede:
--   SELECT * FROM hotel_tatuyu.funcionarios;     -- ORA-00942 (sem acesso)  ✔
--   SELECT * FROM hotel_tatuyu.transacoes;       -- ORA-00942               ✔
--   EXEC DBMS_SESSION.SET_IDENTIFIER('u_ana');
--   SELECT * FROM hotel_tatuyu.v_h_reservas;     -- só as reservas da Ana    ✔

-- =====================================================================
-- 6. CONSULTAS PRONTAS PARA "CONVERSAR EM SQL"
-- =====================================================================
-- Quartos livres/limpos agora:
--   SELECT numero, tipo FROM v_quartos_painel WHERE status = 'limpo' AND hospede_atual IS NULL;
-- Chegadas de hoje:
--   SELECT codigo, hospede_nome, quarto FROM v_reservas_completas
--    WHERE data_entrada = TRUNC(SYSDATE) AND status = 'confirmada';
-- Chamados abertos por prioridade:
--   SELECT quarto_numero, resumo, prioridade FROM chamados
--    WHERE status <> 'concluido' ORDER BY DECODE(prioridade,'alta',1,'media',2,3), criado_em;
-- Faturamento do mês:
--   SELECT * FROM v_caixa_mensal ORDER BY mes DESC;
-- Nota média por quesito:
--   SELECT ROUND(AVG(nota_limpeza),1) limpeza, ROUND(AVG(nota_atendimento),1) atendimento,
--          ROUND(AVG(nota_gastronomia),1) gastronomia FROM avaliacoes;
-- Taxa de ocupação de hoje:
--   SELECT ROUND(100 * COUNT(CASE WHEN status = 'ocupado' THEN 1 END) / COUNT(*)) AS ocupacao_pct
--     FROM v_quartos_painel;
