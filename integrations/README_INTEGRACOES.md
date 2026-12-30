# Integrações & Entrega sem Lock-in — AtendeIA WhatsApp Ops

Templates prontos para importar na **conta do próprio cliente**, mantendo **zero credenciais** no repositório:

1. **n8n Workflow ([n8n_whatsapp_ia_workflow.json](n8n_whatsapp_ia_workflow.json))**
   - Importe no n8n do cliente (`Workflows → Import from File`).
   - Defina nas variáveis de ambiente do n8n:
     - `PRIVACY_SALT` (**obrigatório em produção** — salt aleatório para rehash SHA-256 server-side; não deixe vazio fora de testes locais)
     - `GOOGLE_SHEETS_SPREADSHEET_ID` (ID da planilha de auditoria do cliente)
     - `LLM_CONFIDENCE_THRESHOLD` (padrão `0.72`, faixa `0.50`–`0.95`)
     - `HUMAN_HANDOFF_WEBHOOK_URL` (endpoint da fila humana / Slack / Chatwoot / CRM)
   - O nó `Guardrails LGPD, Prompt Injection, Rehash SHA-256 e Triagem`:
     - Remove HTML/XSS e caracteres de controle;
     - Redige CPF, e-mail e telefone em texto livre;
     - Bloqueia Prompt Injection (`blocked_policy`);
     - Rejeita telefone bruto fora do padrão `/^\(\d{2}\) \*{4,5}-\d{4}$/`;
     - Aplica `modo_envio: 'webhook_ok'` e grava na planilha usando mapeamento explícito `defineBelow` (sem vazar `valido`).

2. **Google Sheets / Apps Script ([google_sheets_audit.gs](google_sheets_audit.gs))**
   - Crie uma planilha vazia no Google Drive do cliente com aba `Audit_AtendeIA`.
   - Em *Extensões → Apps Script*, cole o código e configure em *Configurações do Projeto → Propriedades do Script*:
     - `SPREADSHEET_ID`
     - `SHEET_NAME` (`Audit_AtendeIA`)
     - `PRIVACY_SALT` (**obrigatório em produção**)
     - `WEBHOOK_TOKEN` (opcional, recomendado para autenticar chamadas ao Web App via `body.webhook_token`)
   - Publique como *App da Web* (executando como proprietário, acesso conforme política interna do cliente).
   - O `doPost` valida máscara estrita, hash SHA-256, `decisao` allowlist, aplica redação de PII em defesa em profundidade, proteção contra Formula Injection e força `modo_envio = "webhook_ok"`.
